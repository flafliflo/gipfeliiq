// Verbindet einen Raum-Zustand mit einem Transport.
// Host: wendet Ereignisse an (roomReducer) und verteilt den Zustand. Gast: zeigt den Zustand und meldet Antworten.
import { shuffle, type Rng } from '../domain/random'
import {
  createRoom, roomReducer, validDetail, validPlayer,
  type AnswerDetail, type Player, type QuestionRef, type RoomEvent, type RoomSettings, type RoomState, type Team,
} from '../domain/room'
import type { HostRoomStore } from '../storage/host-room'
import { canReact, ReactionFeed, type Reaction } from './reactions'
import type { RoomConnection, RoomMessage, RoomTransport } from './transport'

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
  present: Player[] = []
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
      this.grace = setTimeout(() => {
        this.grace = null
        this.onPresence(this.present)
      }, 4000)
      if (initial?.phase === 'question' && initial.deadline !== null && initial.deadline <= this.now()) this.reveal()
      else this.scheduleReveal()
    }
    this.connection = options.transport.join(options.code, options.me, {
      onMessage: (m) => this.onMessage(m),
      onPresence: (players) => this.onPresence(players),
    })
    if (this.state && this.isHost) {
      this.store?.save(this.state, this.now())
      this.send({ type: 'state', state: this.state })
    }
  }

  private send(message: RoomMessage) {
    this.connection?.send(message)
  }

  get hostPresent(): boolean {
    if (this.isHost) return true
    return this.state !== null && this.present.some((p) => p.id === this.state?.hostId)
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
    else this.send(event)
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
    this.store?.clear()
    this.disconnect()
  }

  disconnect() {
    this.closed = true
    this.feed.clear()
    if (this.grace) clearTimeout(this.grace)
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
    if (message.type === 'reaction') {
      const player = this.state?.players.find(p => p.id === message.playerId)
      if (player) this.feed.add(player.id, player.name, message.reaction, this.now(), () => this.notify())
      return
    }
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
    const { players, settings, questions, version } = message.state
    if (!Array.isArray(players) || !players.every(validPlayer) || !Array.isArray(settings?.categoryIds)
      || !Array.isArray(questions) || !Number.isFinite(version)) return
    if (this.state && message.state.version <= this.state.version) return
    this.state = message.state
    this.notify()
  }

  private onPresence(players: Player[]) {
    if (this.closed) return
    players = players.filter(validPlayer)
    this.present = players
    if (this.isHost && this.state) {
      const ids = new Set(players.map((p) => p.id))
      for (const p of players) {
        const known = this.state.players.find((x) => x.id === p.id)
        if (!known || !known.connected || known.name !== p.name) this.dispatch({ type: 'join', player: p })
      }
      for (const p of this.state.players) {
        if (!this.grace && p.connected && p.id !== this.me.id && !ids.has(p.id)) this.dispatch({ type: 'leave', playerId: p.id })
      }
      // Neue Gäste brauchen den aktuellen Stand, auch wenn sich nichts geändert hat
      this.send({ type: 'state', state: this.state })
    }
    this.notify()
  }
}
