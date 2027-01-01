// Verbindet einen Raum-Zustand mit einem Transport.
// Host: wendet Ereignisse an (roomReducer) und verteilt den Zustand. Gast: zeigt den Zustand und meldet Antworten.
import { shuffle, type Rng } from '../domain/random'
import {
  active, type Stake, createRoom, roomReducer, validDetail, validPlayer, validState, safePlayer,
  type AnswerDetail, type Player, type RoomRef, type RoomEvent, type RoomSettings, type RoomState, type Team,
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
  private draftTimer?: ReturnType<typeof setTimeout>
  private lastDraftAt = -Infinity
  private broadcast?: ReturnType<typeof setTimeout>
  isHost: boolean
  private election?: ReturnType<typeof setTimeout>
  private missingSince?: number
  /** Kam seit der letzten Nachfrage etwas an? */
  private heard = false
  private clockHost?: string
  // Bei der Übernahme zählen auch Antworten, die der alte Host noch nicht bestätigt hat.
  private unconfirmed = new Map<string, Extract<RoomEvent, { type: 'answer' | 'stake' }>>()
  readonly me: Player & { screen?: boolean }
  readonly code: string
  // Kann während join() noch fehlen, wenn ein Transport die Anwesenheit sofort meldet
  private connection: RoomConnection | null = null
  private listeners = new Set<Listener>()
  private timer: ReturnType<typeof setTimeout> | null = null
  private store?: HostRoomStore
  private grace: ReturnType<typeof setTimeout> | null = null
  online = true
  missedAnswer = false
  private pending?: Extract<RoomMessage, { type: 'answer' | 'stake' }>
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

  static watch(options: Pick<BaseOptions, 'transport' | 'code' | 'now'>): RoomSession {
    const me = { id: 'tv-' + crypto.getRandomValues(new Uint32Array(3)).join('-'), name: 'TV', color: 'glacier', screen: true }
    return new RoomSession({ ...options, me }, null)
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
    this.store = options.store
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', this.wake)
    this.waitingForSync = resumed
    this.connection = options.transport.join(options.code, { ...this.me, host: this.isHost }, {
      onStatus: online => {
        if (this.closed || online === this.online) return
        this.online = online
        if (this.isHost && !online) {
          this.clearDepartures()
          this.waitingForSync = true
        }
        if (online) this.resend()
        this.planElection()
        this.notify()
      },
      onMessage: (m) => this.onMessage(m),
      onPresence: (players) => this.onPresence(players),
    })
    if (this.state && this.isHost && !resumed) {
      this.store?.save(this.state, this.now())
      this.send({ type: 'state', state: this.state })
    }
  }

  private send(message: RoomMessage) {
    // Der TV hört nur zu, darf aber nach dem aktuellen Stand fragen.
    if (this.me.screen && message.type !== 'sync') return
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

  start(questions: RoomRef[]) {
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

  togglePause() {
    this.dispatch({ type: 'togglePause' })
  }

  /** Zwischenstand der aktuellen Frage (nur gültig, solange diese Frage läuft) */
  get draft(): Draft | null {
    const d = this.latestDraft
    return d && this.state?.phase === 'question' && d.index === this.state.index ? d : null
  }

  sendDraft(index: number, detail: AnswerDetail) {
    if (this.me.screen) return
    this.latestDraft = { playerId: this.me.id, index, detail }
    if (this.draftTimer) return
    const send = () => {
      this.draftTimer = undefined
      if (!this.draft || this.draft.playerId !== this.me.id) return
      this.lastDraftAt = this.now()
      this.send({ type: 'draft', ...this.draft })
    }
    const wait = this.lastDraftAt + 250 - this.now()
    if (wait > 0) this.draftTimer = setTimeout(send, wait)
    else send()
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
    this.submit({ type: 'answer', playerId: this.me.id, index, points, detail, joker })
  }

  stake(share: Stake['share']) {
    if (this.state) this.submit({ type: 'stake', playerId: this.me.id, index: this.state.index, share })
  }

  private submit(event: Extract<RoomEvent, { type: 'answer' | 'stake' }>) {
    if (!this.state || !active(this.state) || (event.type === 'stake') !== (this.state.phase === 'stake')) return
    if (this.isHost) this.dispatch(event)
    else if (!this.closed && !this.pending && this.state.index === event.index
      && this.state.players.find(p => p.id === this.me.id)?.lastPoints === null) {
      this.unconfirmed.set(this.me.id, event.type === 'answer' ? { ...event, now: this.now() } : event)
      this.pending = { ...event, roundId: this.state.roundId }
      this.retry = setInterval(() => this.resend(), 2000)
      this.resend()
    }
  }

  get localDeadline() {
    return this.localTime(this.state?.deadline)
  }

  get localNextAt() {
    return this.localTime(this.state?.nextAt)
  }

  private localTime(deadline?: number | null) {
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

  get successor() {
    return this.state?.players.find(p => p.connected && p.id !== this.me.id)
  }

  leave() {
    const s = this.state
    if (this.isHost && !this.waitingForSync && s && this.successor) {
      const next = roomReducer(s, { type: 'leave', playerId: this.me.id }, this.now())
      this.send({ type: 'state', handover: true, state: {
        ...next, term: (s.term ?? 0) + 1, hostId: this.successor.id,
      } })
    }
    if (!this.isHost) this.send({ type: 'leave', playerId: this.me.id })
    if (this.isHost) this.store?.clear()
    this.disconnect()
  }

  disconnect() {
    this.closed = true
    clearTimeout(this.election)
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', this.wake)
    clearTimeout(this.broadcast)
    clearTimeout(this.draftTimer)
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
    if (this.closed || this.waitingForSync || !this.isHost || !this.state) return
    const now = this.now()
    const next = roomReducer(this.state, event.type === 'answer' ? { ...event, now } : event, now)
    if (next === this.state) return
    const sameStep = this.state.phase === next.phase && this.state.index === next.index
    this.state = next
    this.store?.save(next, this.now())
    if (sameStep && active(next) && (event.type === 'bet' || (event.type === 'answer' && event.playerId !== this.me.id))) {
      this.broadcast ??= setTimeout(this.publish, 200)
    } else {
      this.schedule()
      this.publish()
    }
    this.notify()
  }

  private publish = () => {
    clearTimeout(this.broadcast)
    this.broadcast = undefined
    if (this.isHost && this.state && !this.waitingForSync) this.send({ type: 'state', state: this.state })
  }

  private wake = () => {
    if (!this.isHost) {
      // Im Schlaf verpasste Nachrichten nachholen
      if (!document.hidden) this.send({ type: 'sync' })
      return
    }
    if (this.waitingForSync) return
    const s = this.state
    if (s && active(s) && s.deadline !== null && s.deadline + 500 <= this.now()) this.reveal()
    else if (s?.nextAt != null && s.nextAt <= this.now()) this.next()
    else this.schedule()
  }

  private schedule() {
    if (this.timer) clearTimeout(this.timer)
    this.timer = null
    const s = this.state
    const due = s && active(s) && s.deadline != null ? s.deadline + 500 : s?.nextAt
    if (due != null) this.timer = setTimeout(this.wake, Math.max(0, due - this.now()))
  }

  private onMessage(message: RoomMessage) {
    if (this.closed || !message) return
    this.heard = true
    if (message.type === 'pong') return
    if (message.type === 'sync') {
      if (this.isHost) this.publish()
      else this.send({ type: 'pong' })
      return
    }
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
    if ((message.type === 'answer' || message.type === 'stake') && message.roundId !== undefined && message.roundId !== this.state?.roundId) return
    if (message.type === 'answer' || message.type === 'stake' || message.type === 'team') {
      if (this.isHost) this.dispatch(message)
      else if (message.type !== 'team' && this.state && active(this.state) && this.state.index === message.index
        && (message.type === 'stake' ? this.state.phase === 'stake' : this.state.phase !== 'stake'
          && (this.state.phase === 'vote') === (message.detail?.kind === 'vote') && Number.isFinite(message.points)) && !this.unconfirmed.has(message.playerId)
        && this.state.players.some(p => p.id === message.playerId && p.lastPoints === null)) {
        this.unconfirmed.set(message.playerId, message.type === 'answer' ? { ...message, now: this.now() } : message)
      }
      return
    }
    if (message.type === 'draft') {
      if (!validDetail(message.detail) || !this.state?.players.some((p) => p.id === message.playerId)) return
      this.latestDraft = { playerId: message.playerId, index: message.index, detail: message.detail }
      this.notify()
      return
    }
    if (message.type !== 'state' || message.state?.code !== this.code) return
    const { state, sentAt } = message
    try {
      if (!validState(state)) return
    } catch {
      return
    }
    const current = this.state
    const term = (state.term ?? 0) - (current?.term ?? 0)
    const order = !current ? 1 : term || (state.hostId === current.hostId
      ? state.version - current.version : state.hostId < current.hostId ? 1 : -1)
    if (order < 0) {
      if (this.isHost && current) this.send({ type: 'state', state: current })
      return
    }
    if (this.isHost && order === 0) return
    if (this.isHost && !this.waitingForSync && current && term > 0 && state.version < current.version) {
      // Jemand hat mit einem älteren Stand übernommen, obwohl hier weitergespielt wird.
      this.state = { ...current, term: state.term! + 1, version: current.version + 1 }
      this.store?.save(this.state, this.now())
      this.publish()
      this.notify()
      return
    }
    const previous = this.offset
    // Bei der Übergabe läuft die Nachricht noch auf der Uhr des alten Hosts.
    if (!message.handover && this.clockHost !== state.hostId) {
      this.offset = -Infinity
      this.clockHost = state.hostId
    }
    if (sentAt !== undefined && Number.isFinite(sentAt)) this.offset = Math.max(this.offset, sentAt - this.now())
    const changed = state.roundId !== this.state?.roundId || state.index !== this.state?.index
    const stepChanged = changed || current?.phase !== state.phase
    const newer = order > 0
    if (newer && (changed || (stepChanged && active(state)))) this.missedAnswer = false
    if (this.pending) {
      if (!changed && state.players.find(p => p.id === this.me.id)?.lastPoints != null) this.stopRetry()
      else if (newer && stepChanged) {
        this.missedAnswer = !active(state)
        this.stopRetry()
      }
    }
    if (newer) {
      if (stepChanged) this.unconfirmed.clear()
      else for (const p of state.players) if (p.lastPoints !== null) this.unconfirmed.delete(p.id)
      this.state = { ...state, players: state.players.map(safePlayer) }
      if (this.isHost) {
        this.isHost = false
        this.clearDepartures()
        this.exits.clear()
        if (this.timer) clearTimeout(this.timer)
        clearTimeout(this.broadcast)
        this.broadcast = undefined
        this.store?.clear()
        this.connection?.setHost(false)
      }
      if (message.handover && state.hostId === this.me.id && !this.present.some(p => p.id === this.me.id && p.host)) {
        this.takeOver(current?.hostId, true)
        return
      }
      this.missingSince = undefined
      if (term || current?.hostId !== state.hostId) this.resend()
    }
    if (newer || previous !== this.offset) {
      this.planElection()
      this.notify()
    }
  }

  private planElection() {
    clearTimeout(this.election)
    const s = this.state
    if (!this.online || !s || this.isHost || this.closed) {
      this.missingSince = undefined
      return
    }
    const now = this.now()
    this.missingSince = this.hostPresent ? undefined : this.missingSince ?? now
    const due = active(s) ? this.localDeadline : this.localNextAt
    const at = Math.min((this.missingSince ?? Infinity) + 8000, (due ?? Infinity) + 6001)
    const rank = s.players.filter(p => p.connected && p.id !== s.hostId && this.present.some(x => x.id === p.id))
      .findIndex(p => p.id === this.me.id)
    if (rank < 0 || !Number.isFinite(at)) return
    this.election = setTimeout(() => {
      // Ein aufgewachtes Handy kennt vielleicht nur einen alten Stand: zuerst nachfragen.
      this.heard = false
      this.send({ type: 'sync' })
      this.election = setTimeout(() => {
        const others = this.present.some(p => p.id !== this.me.id && p.id !== s.hostId)
        if (this.heard || !others) this.takeOver(s.hostId)
        else this.planElection()
      }, 2000)
    }, Math.max(0, at + rank * 4000 - 2000 - now))
  }

  private takeOver(old?: string, handed = false) {
    const s = this.state!
    clearTimeout(this.election)
    this.isHost = true
    this.waitingForSync = false
    this.state = {
      ...s, hostId: this.me.id, version: s.version + 1,
      term: (s.term ?? 0) + (handed ? 0 : 1),
      deadline: this.localDeadline, nextAt: this.localNextAt,
    }
    this.offset = -Infinity
    this.clockHost = this.me.id
    for (const answer of this.unconfirmed.values()) {
      this.state = roomReducer(this.state, answer, this.now())
    }
    this.unconfirmed.clear()
    this.stopRetry()
    if (old && !this.present.some(p => p.id === old)) {
      this.state = roomReducer(this.state, { type: 'leave', playerId: old }, this.now())
    }
    this.store?.save(this.state, this.now())
    this.wake()
    this.onPresence(this.present.filter(p => !handed || p.id !== old))
    this.connection?.setHost(true)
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
      if (validPlayer(p) && !p.screen && !unique.get(p.id)?.host) unique.set(p.id, safePlayer(p))
    }
    const players = [...unique.values()]
    this.present = players
    this.planElection()
    if (this.isHost && this.state) {
      if (!this.online) return
      if (this.waitingForSync) {
        if (players.some(p => p.host && p.id !== this.me.id)) return
        this.waitingForSync = false
        this.wake()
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
      this.publish()
    }
    this.notify()
  }
}
