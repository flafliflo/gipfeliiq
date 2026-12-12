// Spielzustand eines Multiplayer-Raums als reine Funktion (Reducer).
// Nur der Host wendet Ereignisse an und verteilt danach den neuen Zustand an alle.
import type { QuestionKind } from '../content/types'
import type { Rng } from './random'

export interface Player {
  id: string
  name: string
  color: string
}

export interface RoomPlayer extends Player {
  score: number
  /** Punkte der aktuellen Frage; null = noch nicht geantwortet */
  lastPoints: number | null
  connected: boolean
}

export interface QuestionRef {
  categoryId: string
  kind: QuestionKind
  id: string
}

export interface RoomSettings {
  categoryIds: string[]
  count: number
  seconds: number
}

export type Phase = 'lobby' | 'question' | 'reveal' | 'finished'

export interface RoomState {
  code: string
  hostId: string
  phase: Phase
  players: RoomPlayer[]
  settings: RoomSettings
  questions: QuestionRef[]
  index: number
  /** Zeitpunkt (ms), an dem die aktuelle Frage endet */
  deadline: number | null
  /** Steigt bei jeder Änderung, damit Mitspieler alte Nachrichten verwerfen können */
  version: number
}

export type RoomEvent =
  | { type: 'join'; player: Player }
  | { type: 'leave'; playerId: string }
  | { type: 'settings'; settings: RoomSettings }
  | { type: 'start'; questions: QuestionRef[]; now: number }
  | { type: 'answer'; playerId: string; index: number; points: number }
  | { type: 'reveal' }
  | { type: 'next'; now: number }

const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'

export function createRoomCode(rng: Rng): string {
  return Array.from({ length: 4 }, () => CODE_LETTERS[Math.floor(rng() * CODE_LETTERS.length)]).join('')
}

const newPlayer = (p: Player): RoomPlayer => ({ ...p, score: 0, lastPoints: null, connected: true })

export function createRoom(code: string, host: Player, settings: RoomSettings): RoomState {
  return {
    code,
    hostId: host.id,
    phase: 'lobby',
    players: [newPlayer(host)],
    settings,
    questions: [],
    index: 0,
    deadline: null,
    version: 1,
  }
}

function allAnswered(players: RoomPlayer[]): boolean {
  return players.every((p) => !p.connected || p.lastPoints !== null)
}

function apply(state: RoomState, event: RoomEvent): RoomState | null {
  switch (event.type) {
    case 'join': {
      const existing = state.players.find((p) => p.id === event.player.id)
      if (existing) {
        return {
          ...state,
          players: state.players.map((p) => (p.id === event.player.id ? { ...p, ...event.player, connected: true } : p)),
        }
      }
      return { ...state, players: [...state.players, newPlayer(event.player)] }
    }
    case 'leave': {
      if (!state.players.some((p) => p.id === event.playerId && p.connected)) return null
      const players = state.players.map((p) => (p.id === event.playerId ? { ...p, connected: false } : p))
      const next = { ...state, players }
      return state.phase === 'question' && allAnswered(players) ? { ...next, phase: 'reveal' } : next
    }
    case 'settings':
      return state.phase === 'lobby' ? { ...state, settings: event.settings } : null
    case 'start':
      if (state.phase !== 'lobby' && state.phase !== 'finished') return null
      return {
        ...state,
        phase: 'question',
        questions: event.questions,
        index: 0,
        deadline: event.now + state.settings.seconds * 1000,
        players: state.players.map((p) => ({ ...p, score: 0, lastPoints: null })),
      }
    case 'answer': {
      if (state.phase !== 'question' || event.index !== state.index) return null
      const player = state.players.find((p) => p.id === event.playerId)
      if (!player || player.lastPoints !== null) return null
      const points = Math.max(0, Math.min(100, Math.round(event.points)))
      const players = state.players.map((p) =>
        p.id === event.playerId ? { ...p, lastPoints: points, score: p.score + points } : p,
      )
      return { ...state, players, phase: allAnswered(players) ? 'reveal' : 'question' }
    }
    case 'reveal':
      if (state.phase !== 'question') return null
      return {
        ...state,
        phase: 'reveal',
        players: state.players.map((p) => ({ ...p, lastPoints: p.lastPoints ?? 0 })),
      }
    case 'next': {
      if (state.phase !== 'reveal') return null
      if (state.index + 1 >= state.questions.length) return { ...state, phase: 'finished', deadline: null }
      return {
        ...state,
        phase: 'question',
        index: state.index + 1,
        deadline: event.now + state.settings.seconds * 1000,
        players: state.players.map((p) => ({ ...p, lastPoints: null })),
      }
    }
  }
}

export function roomReducer(state: RoomState, event: RoomEvent): RoomState {
  const next = apply(state, event)
  return next ? { ...next, version: state.version + 1 } : state
}

/** Rangliste: meiste Punkte zuerst, bei Gleichstand alphabetisch. */
export function ranking(state: RoomState): RoomPlayer[] {
  return [...state.players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'de-CH'))
}
