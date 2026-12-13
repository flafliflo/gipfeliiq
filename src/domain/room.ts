// Spielzustand eines Multiplayer-Raums als reine Funktion (Reducer).
// Nur der Host wendet Ereignisse an und verteilt danach den neuen Zustand an alle.
import type { QuestionKind } from '../content/types'
import type { Rng } from './random'

/** Was ein Spieler geantwortet hat; alle sehen es in der Auflösung. */
export type AnswerDetail =
  | { kind: 'match'; assignment: Record<string, string> }
  | { kind: 'order'; order: string[] }
  | { kind: 'place'; lat: number; lon: number }

export interface Player {
  id: string
  name: string
  color: string
}

export interface RoomPlayer extends Player {
  score: number
  /** Punkte der aktuellen Frage; null = noch nicht geantwortet */
  lastPoints: number | null
  /** Antwort zur aktuellen Frage (falls mitgeschickt) */
  lastAnswer: AnswerDetail | null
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
  /** together: alle beantworten jede Frage; turns: reihum, die anderen schauen zu */
  mode?: 'together' | 'turns'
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
  /** Im Modus „abwechselnd“: wer die aktuelle Frage beantwortet */
  turnPlayerId: string | null
  /** Steigt bei jeder Änderung, damit Mitspieler alte Nachrichten verwerfen können */
  version: number
}

export type RoomEvent =
  | { type: 'join'; player: Player }
  | { type: 'leave'; playerId: string }
  | { type: 'settings'; settings: RoomSettings }
  | { type: 'start'; questions: QuestionRef[]; now: number }
  | { type: 'answer'; playerId: string; index: number; points: number; detail?: AnswerDetail }
  | { type: 'reveal' }
  | { type: 'next'; now: number }

const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'

export function createRoomCode(rng: Rng): string {
  return Array.from({ length: 4 }, () => CODE_LETTERS[Math.floor(rng() * CODE_LETTERS.length)]).join('')
}

const newPlayer = (p: Player): RoomPlayer => ({ ...p, score: 0, lastPoints: null, lastAnswer: null, connected: true })

const isTurns = (state: RoomState) => state.settings.mode === 'turns'

/** Reihum: Spieler in Beitrittsreihenfolge, nicht verbundene werden übersprungen. */
function turnPlayerFor(players: RoomPlayer[], index: number): string | null {
  const active = players.filter((p) => p.connected)
  return active.length === 0 ? null : active[index % active.length].id
}

const clearAnswers = (players: RoomPlayer[]) => players.map((p) => ({ ...p, lastPoints: null, lastAnswer: null }))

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
    turnPlayerId: null,
    version: 1,
  }
}

/** Frage fertig? Gemeinsam: alle verbundenen haben geantwortet. Abwechselnd: der Spieler, der dran ist. */
function questionDone(state: RoomState, players: RoomPlayer[]): boolean {
  if (isTurns(state)) {
    const turn = players.find((p) => p.id === state.turnPlayerId)
    return !turn || !turn.connected || turn.lastPoints !== null
  }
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
      return state.phase === 'question' && questionDone(state, players) ? { ...next, phase: 'reveal' } : next
    }
    case 'settings':
      return state.phase === 'lobby' ? { ...state, settings: event.settings } : null
    case 'start': {
      if (state.phase !== 'lobby' && state.phase !== 'finished') return null
      const players = clearAnswers(state.players).map((p) => ({ ...p, score: 0 }))
      return {
        ...state,
        phase: 'question',
        questions: event.questions,
        index: 0,
        deadline: event.now + state.settings.seconds * 1000,
        turnPlayerId: isTurns(state) ? turnPlayerFor(players, 0) : null,
        players,
      }
    }
    case 'answer': {
      if (state.phase !== 'question' || event.index !== state.index) return null
      const player = state.players.find((p) => p.id === event.playerId)
      if (!player || player.lastPoints !== null) return null
      if (isTurns(state) && event.playerId !== state.turnPlayerId) return null
      const points = Math.max(0, Math.min(100, Math.round(event.points)))
      const players = state.players.map((p) =>
        p.id === event.playerId
          ? { ...p, lastPoints: points, lastAnswer: event.detail ?? null, score: p.score + points }
          : p,
      )
      return { ...state, players, phase: questionDone(state, players) ? 'reveal' : 'question' }
    }
    case 'reveal':
      if (state.phase !== 'question') return null
      return {
        ...state,
        phase: 'reveal',
        // Abwechselnd: nur wer dran war, bekommt eine Wertung (ggf. 0)
        players: state.players.map((p) =>
          isTurns(state) && p.id !== state.turnPlayerId ? p : { ...p, lastPoints: p.lastPoints ?? 0 },
        ),
      }
    case 'next': {
      if (state.phase !== 'reveal') return null
      if (state.index + 1 >= state.questions.length) return { ...state, phase: 'finished', deadline: null }
      const index = state.index + 1
      const players = clearAnswers(state.players)
      return {
        ...state,
        phase: 'question',
        index,
        deadline: event.now + state.settings.seconds * 1000,
        turnPlayerId: isTurns(state) ? turnPlayerFor(players, index) : null,
        players,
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
