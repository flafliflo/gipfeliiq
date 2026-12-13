// Verbindet einen Raum-Zustand mit einem Transport.
// Host: wendet Ereignisse an (roomReducer) und verteilt den Zustand. Gast: zeigt den Zustand und meldet Antworten.
import { createRoom, roomReducer, type AnswerDetail, type Player, type QuestionRef, type RoomEvent, type RoomSettings, type RoomState } from '../domain/room'
import type { RoomConnection, RoomMessage, RoomTransport } from './transport'

interface BaseOptions {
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
  private latestDraft: Draft | null = null
  readonly isHost: boolean
  readonly me: Player
  readonly code: string
  // Kann während join() noch fehlen, wenn ein Transport die Anwesenheit sofort meldet
  private connection: RoomConnection | null = null
  private listeners = new Set<Listener>()
  private timer: ReturnType<typeof setTimeout> | null = null
  private now: () => number

  static host(options: BaseOptions & { settings: RoomSettings }): RoomSession {
    return new RoomSession(options, createRoom(options.code, options.me, options.settings))
  }

  static guest(options: BaseOptions): RoomSession {
    return new RoomSession(options, null)
  }

  private constructor(options: BaseOptions, initial: RoomState | null) {
    this.isHost = initial !== null
    this.me = options.me
    this.code = options.code
    this.state = initial
    this.now = options.now ?? Date.now
    this.connection = options.transport.join(options.code, options.me, {
      onMessage: (m) => this.onMessage(m),
      onPresence: (players) => this.onPresence(players),
    })
    if (this.isHost && this.state) this.send({ type: 'state', state: this.state })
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

  answer(index: number, points: number, detail?: AnswerDetail) {
    const event = { type: 'answer' as const, playerId: this.me.id, index, points, detail }
    if (this.isHost) this.dispatch(event)
    else this.send(event)
  }

  leave() {
    if (this.timer) clearTimeout(this.timer)
    this.connection?.leave()
    this.listeners.clear()
  }

  private notify() {
    this.listeners.forEach((l) => l())
  }

  /** Nur der Host verändert den Zustand. */
  private dispatch(event: RoomEvent) {
    if (!this.isHost || !this.state) return
    const next = roomReducer(this.state, event)
    if (next === this.state) return
    this.state = next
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
    if (message.type === 'answer') {
      if (this.isHost) this.dispatch(message)
      return
    }
    if (message.type === 'draft') {
      this.latestDraft = { playerId: message.playerId, index: message.index, detail: message.detail }
      this.notify()
      return
    }
    if (this.isHost || message.state.code !== this.code) return
    if (this.state && message.state.version <= this.state.version) return
    this.state = message.state
    this.notify()
  }

  private onPresence(players: Player[]) {
    this.present = players
    if (this.isHost && this.state) {
      const ids = new Set(players.map((p) => p.id))
      for (const p of players) {
        const known = this.state.players.find((x) => x.id === p.id)
        if (!known || !known.connected || known.name !== p.name) this.dispatch({ type: 'join', player: p })
      }
      for (const p of this.state.players) {
        if (p.connected && !ids.has(p.id)) this.dispatch({ type: 'leave', playerId: p.id })
      }
      // Neue Gäste brauchen den aktuellen Stand, auch wenn sich nichts geändert hat
      this.send({ type: 'state', state: this.state })
    }
    this.notify()
  }
}
