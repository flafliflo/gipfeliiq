// Verbindet einen Raum-Zustand mit einem Transport.
// Host: wendet Ereignisse an (roomReducer) und verteilt den Zustand. Gast: zeigt den Zustand und meldet Antworten.
import { shuffle, type Rng } from '../domain/random'
import {
  createRoom, roomReducer, validDetail, validPlayer, validState, safePlayer,
  type AnswerDetail, type Player, type QuestionRef, type RoomEvent, type RoomSettings, type RoomState, type Team,
} from '../domain/room'
import type { HostRoomStore } from '../storage/host-room'
import { canReact, ReactionFeed, type Reaction } from './reactions'
import type { Presence, RoomConnection, RoomMessage, RoomTransport } from './transport'

interface BaseOptions {
  store?: HostRoomStore
  transport: RoomTransport
  me: Player
  code: string
  now?: () => number
}

type Listener = () => void

export interface Draft {
  playerId: string
  index: number
  detail: AnswerDetail
}

export class RoomSession {
  state: RoomState | null = null
  present: Presence[] = []
  /** Zählt jede Änderung; daran erkennt die Ansicht, ob sie etwas verpasst hat. */
  revision = 0
  private latestDraft: Draft | null = null
  readonly isHost: boolean
  readonly me: Player
  readonly code: string
  // Kann während join() noch fehlen, wenn ein Transport die Anwesenheit sofort meldet
  private connection: RoomConnection | null = null
  private listeners = new Set<Listener>()
  private timer: ReturnType<typeof setTimeout> | null = null
  private store?: HostRoomStore
  private grace: ReturnType<typeof setTimeout> | null = null
  online = true
  missedAnswer = false
  private pending?: Extract<RoomMessage, { type: 'answer' }>
  private retry?: ReturnType<typeof setInterval>
  private offset = -Infinity
  private waitingForSync = false
  private departures = new Map<string, ReturnType<typeof setTimeout>>()
  private exits = new Set<string>()
  private closed = false
  private feed = new ReactionFeed()
  private lastSent = -Infinity
  private now: () => number

  static host(options: BaseOptions & { settings: RoomSettings }): RoomSession {
    return new RoomSession(options, createRoom(options.code, options.me, options.settings))
  }

  static resume(options: BaseOptions & { store: HostRoomStore }): RoomSession {
    const saved = options.store.load(options.code, options.me.id, (options.now ?? Date.now)())
    return saved
      ? new RoomSession(options, { ...saved, version: saved.version + 1 }, true)
      : RoomSession.guest(options)
  }

  static guest(options: BaseOptions): RoomSession {
    return new RoomSession(options, null)
  }

  private constructor(options: BaseOptions, initial: RoomState | null, resumed = false) {
    this.isHost = initial !== null
    this.me = options.me
    this.code = options.code
    this.state = initial
    this.now = options.now ?? Date.now
    if (initial) this.store = options.store
    if (resumed) {
      this.waitingForSync = true
      if (initial?.phase === 'question' && initial.deadline !== null && initial.deadline <= this.now()) this.reveal()
      else this.scheduleReveal()
    }
    this.connection = options.transport.join(options.code, { ...this.me, host: this.isHost }, {
      onStatus: online => {
        if (this.closed || online === this.online) return
        this.online = online
        if (this.isHost && !online) {
          this.clearDepartures()
          this.waitingForSync = true
        }
        if (online) this.resend()
        this.notify()
      },
      onMessage: (m) => this.onMessage(m),
      onPresence: (players) => this.onPresence(players),
    })
    if (this.state && this.isHost) {
      this.store?.save(this.state, this.now())
      this.send({ type: 'state', state: this.state })
    }
  }

  private send(message: RoomMessage) {
    this.connection?.send(message.type === 'state' ? { ...message, sentAt: this.now() } : message)
  }

  get hostPresent(): boolean {
    if (this.isHost) return true
    return this.present.some(p => p.host === true)
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  updateSettings(settings: RoomSettings) {
    this.dispatch({ type: 'settings', settings })
  }

  start(questions: QuestionRef[]) {
    this.dispatch({ type: 'start', questions, now: this.now() })
  }

  lobby() {
    this.dispatch({ type: 'lobby' })
  }

  bet(yes: boolean) {
    if (!this.state?.roundId) return
    const { roundId, index } = this.state
    const message = { type: 'bet' as const, playerId: this.me.id, roundId, index, yes }
    if (this.isHost) this.onMessage(message)
    else this.send(message)
  }

  reveal() {
    this.dispatch({ type: 'reveal' })
  }

  next() {
    this.dispatch({ type: 'next', now: this.now() })
  }

  /** Zwischenstand der aktuellen Frage (nur gültig, solange diese Frage läuft) */
  get draft(): Draft | null {
    const d = this.latestDraft
    return d && this.state?.phase === 'question' && d.index === this.state.index ? d : null
  }

  sendDraft(index: number, detail: AnswerDetail) {
    this.latestDraft = { playerId: this.me.id, index, detail }
    this.send({ type: 'draft', ...this.latestDraft })
  }

  switchTeam(team: Team) {
    const event = { type: 'team' as const, playerId: this.me.id, team }
    if (this.isHost) this.dispatch(event)
    else this.send(event)
  }

  shuffleTeams(rng: Rng) {
    if (!this.isHost || !this.state) return
    const ids = this.state.players.filter((p) => p.connected).map((p) => p.id)
    this.dispatch({ type: 'shuffle', ids: shuffle(ids, rng) })
  }

  answer(index: number, points: number, detail?: AnswerDetail, joker?: boolean) {
    const event = { type: 'answer' as const, playerId: this.me.id, index, points, detail, joker }
    if (this.isHost) this.dispatch(event)
    else if (!this.closed && !this.pending && this.state?.phase === 'question' && this.state.index === index
      && this.state.players.find(p => p.id === this.me.id)?.lastPoints === null) {
      this.pending = { ...event, roundId: this.state.roundId }
      this.retry = setInterval(() => this.resend(), 2000)
      this.resend()
    }
  }

  get localDeadline() {
    const deadline = this.state?.deadline
    return deadline == null ? null : deadline - (Number.isFinite(this.offset) ? this.offset : 0)
  }

  private resend() {
    if (this.pending) this.send(this.pending)
  }

  private stopRetry() {
    clearInterval(this.retry)
    this.pending = undefined
  }

  get bubbles() {
    return this.feed.bubbles
  }

  react(reaction: Reaction) {
    const now = this.now()
    if (this.closed || !this.state || !canReact(this.state, this.me.id) || now - this.lastSent < 600) return
    this.lastSent = now
    const message = { type: 'reaction' as const, playerId: this.me.id, reaction }
    this.onMessage(message)
    this.send(message)
  }

  leave() {
    if (!this.isHost) this.send({ type: 'leave', playerId: this.me.id })
    this.store?.clear()
    this.disconnect()
  }

  disconnect() {
    this.closed = true
    this.feed.clear()
    this.clearDepartures()
    this.stopRetry()
    if (this.timer) clearTimeout(this.timer)
    this.connection?.leave()
    this.connection = null
    this.listeners.clear()
  }

  private notify() {
    this.revision++
    this.listeners.forEach((l) => l())
  }

  /** Nur der Host verändert den Zustand. */
  private dispatch(event: RoomEvent) {
    if (this.closed || !this.isHost || !this.state) return
    const next = roomReducer(this.state, event.type === 'answer' ? { ...event, now: this.now() } : event)
    if (next === this.state) return
    this.state = next
    this.store?.save(next, this.now())
    this.scheduleReveal()
    this.send({ type: 'state', state: next })
    this.notify()
  }

  private scheduleReveal() {
    if (this.timer) clearTimeout(this.timer)
    this.timer = null
    const s = this.state
    if (s?.phase === 'question' && s.deadline !== null) {
      const index = s.index
      this.timer = setTimeout(
        () => {
          if (this.state?.phase === 'question' && this.state.index === index) this.reveal()
        },
        Math.max(0, s.deadline - this.now()),
      )
    }
  }

  private onMessage(message: RoomMessage) {
    if (this.closed || !message) return
    if (message.type === 'bet') {
      if (this.isHost) this.dispatch({ ...message, now: this.now() })
      return
    }
    if (message.type === 'reaction') {
      const player = this.state?.players.find(p => p.id === message.playerId)
      if (player) this.feed.add(player.id, player.name, message.reaction, this.now(), () => this.notify())
      return
    }
    if (message.type === 'leave') {
      if (!this.isHost || message.playerId === this.me.id) return
      if (this.grace || this.waitingForSync) this.exits.add(message.playerId)
      else this.dispatch(message)
      return
    }
    if (message.type === 'answer' && message.roundId !== undefined && message.roundId !== this.state?.roundId) return
    if (message.type === 'answer' || message.type === 'team') {
      if (this.isHost) this.dispatch(message)
      return
    }
    if (message.type === 'draft') {
      if (!validDetail(message.detail) || !this.state?.players.some((p) => p.id === message.playerId)) return
      this.latestDraft = { playerId: message.playerId, index: message.index, detail: message.detail }
      this.notify()
      return
    }
    if (this.isHost || message.type !== 'state' || message.state?.code !== this.code) return
    const { state, sentAt } = message
    try {
      if (!validState(state) || (this.state && state.hostId !== this.state.hostId)) return
    } catch {
      return
    }
    const previous = this.offset
    if (sentAt !== undefined && Number.isFinite(sentAt)) this.offset = Math.max(previous, sentAt - this.now())
    const changed = state.roundId !== this.state?.roundId || state.index !== this.state?.index
    const newer = !this.state || state.version > this.state.version
    if (newer && changed) this.missedAnswer = false
    if (this.pending) {
      if (!changed && state.players.find(p => p.id === this.me.id)?.lastPoints != null) this.stopRetry()
      else if (newer && (changed || state.phase !== 'question')) {
        this.missedAnswer = true
        this.stopRetry()
      } else this.resend()
    }
    if (newer) this.state = { ...state, players: state.players.map(safePlayer) }
    if (newer || previous !== this.offset) this.notify()
  }

  private clearDepartures() {
    if (this.grace) clearTimeout(this.grace)
    this.grace = null
    this.departures.forEach(timer => clearTimeout(timer))
    this.departures.clear()
  }

  private onPresence(entries: Presence[]) {
    if (this.closed) return
    const unique = new Map<string, Presence>()
    for (const p of entries) {
      if (validPlayer(p) && !unique.get(p.id)?.host) unique.set(p.id, safePlayer(p))
    }
    const players = [...unique.values()]
    this.present = players
    this.resend()
    if (this.isHost && this.state) {
      if (!this.online) return
      if (this.waitingForSync) {
        this.waitingForSync = false
        this.grace = setTimeout(() => {
          this.grace = null
          for (const playerId of this.exits) this.dispatch({ type: 'leave', playerId })
          this.exits.clear()
        }, 4000)
      }
      for (const p of players) {
        this.exits.delete(p.id)
        clearTimeout(this.departures.get(p.id))
        this.departures.delete(p.id)
        if (p.id === this.me.id) continue
        const known = this.state.players.find((x) => x.id === p.id)
        if (!known || !known.connected || known.name !== p.name) this.dispatch({ type: 'join', player: p })
      }
      for (const p of this.state.players) {
        if (!p.connected || p.id === this.me.id || unique.has(p.id) || this.departures.has(p.id)) continue
        this.departures.set(p.id, setTimeout(() => {
          this.departures.delete(p.id)
          this.dispatch({ type: 'leave', playerId: p.id })
        }, 5000))
      }
      // Neue Gäste brauchen den aktuellen Stand, auch wenn sich nichts geändert hat
      this.send({ type: 'state', state: this.state })
    }
    this.notify()
  }
}
