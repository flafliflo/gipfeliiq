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

export const teamNames = ['Steinböcke', 'Murmeltiere'] as const
export type Team = typeof teamNames[number]

export interface RoomPlayer extends Player {
  team?: Team
  /** Bleibt nach dem Ziel für die Wertung erhalten, auch bei einem Teamwechsel. */
  roundTeam?: Team
  /** Mindestens eine echte Antwort in dieser Runde, auch mit null Punkten. */
  answered?: boolean
  perfectRun?: number
  jokerUsed?: boolean
  lastJoker?: boolean
  lastBonus?: number
  lastBase?: number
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
  speedBonus?: boolean
  jokers?: boolean
  teams?: boolean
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
  roundId?: string
  /** Steigt bei jeder Änderung, damit Mitspieler alte Nachrichten verwerfen können */
  version: number
}

export type RoomEvent =
  | { type: 'join'; player: Player }
  | { type: 'leave'; playerId: string }
  | { type: 'settings'; settings: RoomSettings }
  | { type: 'start'; questions: QuestionRef[]; now: number }
  | { type: 'shuffle'; ids: string[] }
  | { type: 'team'; playerId: string; team: Team }
  | { type: 'answer'; now?: number; joker?: boolean; playerId: string; index: number; points: number; detail?: AnswerDetail }
  | { type: 'reveal' }
  | { type: 'next'; now: number }

const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'

export function createRoomCode(rng: Rng): string {
  return Array.from({ length: 4 }, () => CODE_LETTERS[Math.floor(rng() * CODE_LETTERS.length)]).join('')
}

export function validPlayer(p: Player) {
  return !!p && typeof p.id === 'string' && !!p.id && typeof p.name === 'string' && typeof p.color === 'string'
}

export function validDetail(d: AnswerDetail) {
  if (!d) return false
  switch (d.kind) {
    case 'match':
      return !!d.assignment && typeof d.assignment === 'object' && !Array.isArray(d.assignment)
        && Object.values(d.assignment).every((v) => typeof v === 'string')
    case 'order':
      return Array.isArray(d.order) && d.order.every((v) => typeof v === 'string')
    case 'place':
      return Number.isFinite(d.lat) && Number.isFinite(d.lon)
    default:
      return false
  }
}

export function teamsReady(state: RoomState) {
  return !state.settings.teams || teamNames.every((team) => state.players.some((p) => p.connected && p.team === team))
}

export function teamScores(state: RoomState) {
  return teamNames.map((team) => {
    const members = state.players.filter((p) => (p.roundTeam ?? p.team) === team && (p.connected || p.score > 0))
    return Math.round(members.reduce((sum, p) => sum + p.score, 0) / (members.length || 1))
  })
}

function smallerTeam(players: RoomPlayer[]) {
  const sizes = teamNames.map((team) => players.filter((p) => p.connected && p.team === team).length)
  return sizes[0] <= sizes[1] ? teamNames[0] : teamNames[1]
}

function splitTeams(players: RoomPlayer[], ids: string[]) {
  const order = new Map(ids.map((id, index) => [id, index]))
  return players.map((p, index) => ({ ...p, team: teamNames[(order.get(p.id) ?? index) % 2] }))
}

const newPlayer = (p: Player): RoomPlayer => ({ ...p, score: 0, lastPoints: null, lastAnswer: null, connected: true })

const isTurns = (state: RoomState) => state.settings.mode === 'turns'

/** Reihum: Spieler in Beitrittsreihenfolge, nicht verbundene werden übersprungen. */
function turnPlayerFor(players: RoomPlayer[], index: number): string | null {
  const active = players.filter((p) => p.connected)
  return active.length === 0 ? null : active[index % active.length].id
}

const clearAnswers = (players: RoomPlayer[]) => players.map((p) => ({
  ...p, lastPoints: null, lastAnswer: null, lastJoker: false, lastBonus: 0, lastBase: undefined,
}))

export function createRoom(code: string, host: Player, settings: RoomSettings): RoomState {
  return {
    code,
    hostId: host.id,
    phase: 'lobby',
    players: [{ ...newPlayer(host), team: settings.teams ? teamNames[0] : undefined }],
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

export function basePoints(points: number) {
  return Math.max(0, Math.min(100, Math.round(points)))
}

export function nextPerfectRun(player: RoomPlayer, base: number) {
  return base === 100 ? (player.perfectRun ?? 0) + 1 : 0
}

function apply(state: RoomState, event: RoomEvent): RoomState | null {
  switch (event.type) {
    case 'join': {
      if (!validPlayer(event.player)) return null
      const { id, name, color } = event.player
      const existing = state.players.find((p) => p.id === id)
      if (existing) {
        return {
          ...state,
          players: state.players.map((p) => (p.id === id ? { ...p, name, color, connected: true } : p)),
        }
      }
      const team = state.settings.teams ? smallerTeam(state.players) : undefined
      const player = { ...newPlayer({ id, name, color }), team, roundTeam: team }
      return { ...state, players: [...state.players, player] }
    }
    case 'leave': {
      if (!state.players.some((p) => p.id === event.playerId && p.connected)) return null
      const players = state.players.map((p) => (p.id === event.playerId ? { ...p, connected: false } : p))
      const next = { ...state, players }
      return state.phase === 'question' && questionDone(state, players) ? { ...next, phase: 'reveal' } : next
    }
    case 'settings': {
      if (state.phase !== 'lobby') return null
      const ids = state.players.filter((p) => p.connected).map((p) => p.id)
      const players = event.settings.teams && !state.settings.teams ? splitTeams(state.players, ids) : state.players
      return { ...state, settings: event.settings, players }
    }
    case 'shuffle':
      if (!state.settings.teams || state.phase !== 'lobby') return null
      return { ...state, players: splitTeams(state.players, event.ids) }
    case 'team': {
      if (!state.settings.teams || (state.phase !== 'lobby' && state.phase !== 'finished')) return null
      if (!teamNames.includes(event.team) || !state.players.some((p) => p.connected && p.id === event.playerId)) return null
      const players = state.players.map((p) => p.id === event.playerId ? { ...p, team: event.team } : p)
      return { ...state, players }
    }
    case 'start': {
      if (state.phase !== 'lobby' && state.phase !== 'finished') return null
      if (!teamsReady(state)) return null
      const players = clearAnswers(state.players).map((p) => ({
        ...p, score: 0, answered: false, perfectRun: 0, jokerUsed: false, roundTeam: p.team,
      }))
      return {
        ...state,
        phase: 'question',
        roundId: event.now + '-' + state.version,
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
      if (!Number.isFinite(event.points)) return null
      const base = basePoints(event.points)
      const total = state.settings.seconds * 1000
      const remaining = state.deadline !== null && event.now !== undefined && Number.isFinite(event.now)
        ? Math.max(0, Math.min(total, state.deadline - event.now))
        : 0
      const bonus = state.settings.speedBonus && total > 0 ? Math.round(base * 0.5 * remaining / total) : 0
      const joker = !!state.settings.jokers && event.joker === true && !player.jokerUsed
      const points = (base + bonus) * (joker ? 2 : 1)
      const lastAnswer = event.detail && validDetail(event.detail) ? event.detail : null
      const players = state.players.map((p) =>
        p.id === event.playerId
          ? {
              ...p,
              lastPoints: points,
              answered: true,
              perfectRun: nextPerfectRun(p, base),
              lastBase: base,
              lastBonus: bonus,
              lastJoker: joker,
              jokerUsed: joker || p.jokerUsed,
              lastAnswer,
              score: p.score + points,
            }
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
          p.lastPoints !== null || (isTurns(state) && p.id !== state.turnPlayerId)
            ? p
            : { ...p, lastPoints: 0, perfectRun: 0 },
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
  if (!event) return state
  const next = apply(state, event)
  return next ? { ...next, version: state.version + 1 } : state
}

/** Rangliste: meiste Punkte zuerst, bei Gleichstand alphabetisch. */
export function ranking(state: RoomState): RoomPlayer[] {
  return [...state.players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'de-CH'))
}
