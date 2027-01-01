// Spielzustand eines Multiplayer-Raums als reine Funktion (Reducer).
// Nur der Host wendet Ereignisse an und verteilt danach den neuen Zustand an alle.
import type { QuestionKind } from '../content/types'
import { MAX_NAME, safePlayer, type Player } from './player'
import type { Rng } from './random'
import { validStats, type PlayerStats } from './stats'
export { safePlayer, type Player } from './player'

/** Was ein Spieler geantwortet hat; alle sehen es in der Auflösung. */
export type AnswerDetail =
  | { kind: 'match'; assignment: Record<string, string> }
  | { kind: 'order'; order: string[] }
  | { kind: 'place'; lat: number; lon: number }

export const teamNames = ['Steinböcke', 'Murmeltiere'] as const
export type Team = typeof teamNames[number]

export interface RoomPlayer extends Player {
  team?: Team
  /** Bleibt nach dem Ziel für die Wertung erhalten, auch bei einem Teamwechsel. */
  roundTeam?: Team
  /** Mindestens eine echte Antwort in dieser Runde, auch mit null Punkten. */
  answered?: boolean
  turnsLeft?: number
  bet?: boolean
  betWon?: boolean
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
  joinedLate?: boolean
  /** Zähler für die Auszeichnungen am Schluss */
  stats?: PlayerStats
  /** Einsatz in Punkten vor der letzten Frage; undefined = noch nicht gesetzt */
  stake?: number
  stakeWon?: boolean
  connected: boolean
}

export interface QuestionRef {
  categoryId: string
  kind: QuestionKind
  id: string
}

export const turnsPerPlayer = [3, 5, 8]

export interface RoomSettings {
  autoNext?: boolean
  categoryIds: string[]
  count: number
  perPlayer?: number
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
  term?: number
  hostId: string
  phase: Phase
  players: RoomPlayer[]
  settings: RoomSettings
  questions: QuestionRef[]
  index: number
  /** Zeitpunkt (ms), an dem die aktuelle Frage endet */
  deadline: number | null
  nextAt?: number | null
  /** Im Modus „abwechselnd“: wer die aktuelle Frage beantwortet */
  turnPlayerId: string | null
  roundHostId?: string
  roundId?: string
  /** Steigt bei jeder Änderung, damit Mitspieler alte Nachrichten verwerfen können */
  version: number
}

export interface Bet {
  type: 'bet'
  playerId: string
  roundId: string
  index: number
  yes: boolean
}

export type RoomEvent =
  | (Bet & { now: number })
  | { type: 'lobby' }
  | { type: 'join'; player: Player }
  | { type: 'leave'; playerId: string }
  | { type: 'settings'; settings: RoomSettings }
  | { type: 'start'; questions: QuestionRef[]; now: number }
  | { type: 'shuffle'; ids: string[] }
  | { type: 'team'; playerId: string; team: Team }
  | { type: 'answer'; now?: number; joker?: boolean; playerId: string; index: number; points: number; detail?: AnswerDetail }
  | { type: 'reveal' }
  | { type: 'togglePause' }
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
      return Number.isFinite(d.lat) && Number.isFinite(d.lon) && Math.abs(d.lat) <= 90 && Math.abs(d.lon) <= 180
    default:
      return false
  }
}

export function teamsReady(state: RoomState) {
  return !state.settings.teams || teamNames.every((team) => state.players.some((p) => p.connected && p.team === team))
}

export function teamScores(state: RoomState) {
  return teamNames.map((team) => {
    const members = state.players.filter((p) => p.roundTeam === team && (state.phase === 'finished' || p.connected || p.answered))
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
function turnPlayerFor(players: RoomPlayer[], previous: string | null, teams?: boolean): string | null {
  const start = players.findIndex(p => p.id === previous) + 1
  // Alte gespeicherte Runden ohne Zähler laufen bis zur letzten Frage weiter.
  const eligible = (p: RoomPlayer) => p.connected && p.turnsLeft !== 0
  const queue = (teams ? players : [...players.slice(start), ...players.slice(0, start)]).filter(eligible)
  if (teams) queue.sort((a, b) => (b.turnsLeft ?? 0) - (a.turnsLeft ?? 0))
  const other = teams && previous ? queue.find(p => p.team !== players[start - 1]?.team) : undefined
  return (other ?? queue[0])?.id ?? null
}

export function expectedLength(state: RoomState) {
  if (!isTurns(state) || state.players.every(p => p.turnsLeft === undefined)) return state.questions.length
  const remaining = state.players.reduce((sum, p) => sum + (p.connected ? p.turnsLeft ?? 0 : 0), 0)
  return Math.min(state.questions.length, state.index + 1 + remaining)
}

function assignTurn(state: RoomState, players: RoomPlayer[], now: number): RoomState {
  const turnPlayerId = isTurns(state) ? turnPlayerFor(players, state.turnPlayerId, state.settings.teams) : null
  return {
    ...state, phase: 'question', turnPlayerId, deadline: now + state.settings.seconds * 1000,
    players: clearAnswers(players).map(p => p.id === turnPlayerId && p.turnsLeft
      ? { ...p, turnsLeft: p.turnsLeft - 1 } : p),
  }
}

const clearAnswers = (players: RoomPlayer[]) => players.map((p) => ({
  ...p, joinedLate: undefined, bet: undefined, betWon: undefined, lastPoints: null, lastAnswer: null, lastJoker: false, lastBonus: 0, lastBase: undefined,
}))

export function createRoom(code: string, host: Player, settings: RoomSettings): RoomState {
  return {
    code,
    term: 0,
    hostId: host.id,
    phase: 'lobby',
    players: [{ ...newPlayer(safePlayer(host)), team: settings.teams ? teamNames[0] : undefined }],
    settings: { ...settings, autoNext: settings.autoNext ?? true },
    nextAt: null,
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
  return players.every((p) => !p.connected || p.joinedLate || p.lastPoints !== null)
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
      const { id, name: requested, color } = safePlayer(event.player)
      const existing = state.players.find((p) => p.id === id)
      let name = requested
      for (let n = 2; state.players.some(p => p.id !== id && p.name === name); n++) {
        const suffix = ' ' + n
        name = requested.slice(0, MAX_NAME - suffix.length) + suffix
      }
      if (existing) {
        if (existing.connected && existing.name === name && existing.color === color) return null
        return {
          ...state,
          players: state.players.map((p) => (p.id === id ? { ...p, name, color, connected: true } : p)),
        }
      }
      const team = state.settings.teams ? smallerTeam(state.players) : undefined
      const turnsLeft = state.players.some(p => p.turnsLeft !== undefined) ? 0 : undefined
      const player = {
        ...newPlayer({ id, name, color }), turnsLeft, joinedLate: state.phase === 'question', answered: false, team,
        roundTeam: state.phase === 'finished' ? undefined : team,
      }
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
    case 'lobby':
      if (state.phase !== 'finished') return null
      return {
        ...state, phase: 'lobby', roundId: undefined, questions: [], index: 0, deadline: null, turnPlayerId: null,
        players: state.players.filter(p => p.connected).map(({ id, name, color, team, connected }) => ({
          ...newPlayer({ id, name, color }), team, connected,
        })),
      }
    case 'start': {
      if (state.phase !== 'lobby' && state.phase !== 'finished') return null
      const size = state.players.filter(p => p.connected).length
      if (!teamsReady(state) || !size || !event.questions.length) return null
      const quota = Math.max(1, Math.min(state.settings.perPlayer ?? turnsPerPlayer[0], Math.floor(event.questions.length / size)))
      // Bei sehr kleinen Kategorien braucht es für einen vollen Durchgang Wiederholungen.
      const questions = isTurns(state)
        ? Array.from({ length: size * quota }, (_, i) => event.questions[i % event.questions.length])
        : event.questions
      const players = state.players.filter(p => p.connected).map(p => ({
        ...p, score: 0, answered: false, perfectRun: 0, jokerUsed: false, roundTeam: p.team,
        turnsLeft: isTurns(state) ? (p.connected ? quota : 0) : undefined,
      }))
      return assignTurn({
        ...state, roundHostId: state.hostId, roundId: event.now + '-' + state.version, questions, index: 0, turnPlayerId: null,
      }, players, event.now)
    }
    case 'bet': {
      if (!isTurns(state) || state.phase !== 'question' || !state.roundId || event.roundId !== state.roundId
        || event.index !== state.index || event.playerId === state.turnPlayerId || typeof event.yes !== 'boolean'
        || state.deadline === null || !Number.isFinite(event.now)
        || event.now < state.deadline - state.settings.seconds * 1000
        || event.now >= state.deadline - state.settings.seconds * 500) return null
      const player = state.players.find(p => p.id === event.playerId)
      if (!player?.connected || player.bet !== undefined) return null
      return { ...state, players: state.players.map(p => p === player ? { ...p, bet: event.yes } : p) }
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
    case 'togglePause':
      return state.phase === 'reveal' && state.settings.autoNext ? { ...state } : null
    case 'reveal':
      if (state.phase !== 'question') return null
      return {
        ...state,
        phase: 'reveal',
        // Ohne Antwort bleibt lastPoints null, damit der Gast keine falsche Bestätigung erhält.
        players: state.players.map((p) =>
          p.lastPoints !== null || (isTurns(state) && p.id !== state.turnPlayerId)
            ? p
            : { ...p, perfectRun: 0 },
        ),
      }
    case 'next': {
      if (state.phase !== 'reveal') return null
      if (state.index + 1 >= expectedLength(state)) {
        const players = state.players.map(p => p.connected || p.answered ? p : { ...p, roundTeam: undefined })
        return { ...state, players, phase: 'finished', deadline: null }
      }
      return assignTurn({ ...state, index: state.index + 1 }, state.players, event.now)
    }
  }
}

export function roomReducer(state: RoomState, event: RoomEvent, now?: number): RoomState {
  if (!event) return state
  if (event.type === 'answer' && state.deadline !== null && event.now !== undefined && event.now > state.deadline + 1500) return state
  const next = apply(state, event)
  if (!next) return state
  if (next.phase !== 'reveal') next.nextAt = null
  else if (state.phase !== 'reveal' || event.type === 'togglePause') {
    const start = now ?? (event.type === 'answer' ? event.now : undefined) ?? state.deadline
    const delay = next.players.filter(p => p.connected).length >= 5 ? 12000 : 9000
    next.nextAt = next.settings.autoNext && state.nextAt == null && start != null ? start + delay : null
  }
  if (state.phase === 'question' && next.phase === 'reveal' && isTurns(next)) {
    const turn = next.players.find(p => p.id === next.turnPlayerId)
    if (turn?.connected) {
      const solved = (turn.lastBase ?? 0) >= 50
      next.players = next.players.map(p => {
        if (p.bet === undefined) return p
        const betWon = p.bet === solved
        return { ...p, betWon, score: p.score + (betWon ? 25 : 0) }
      })
    }
  }
  return { ...next, version: state.version + 1 }
}

/** Rangliste: meiste Punkte zuerst, bei Gleichstand alphabetisch. */
export function ranking(state: RoomState): RoomPlayer[] {
  const players = state.settings.teams && state.phase === 'finished' ? state.players.filter(p => p.roundTeam) : state.players
  return [...players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'de-CH'))
}

export function validState(s: RoomState) {
  const { settings, players, questions, index, phase } = s
  return Number.isSafeInteger(s.version) && s.version > 0 && s.version < Number.MAX_SAFE_INTEGER
    && (s.term === undefined || (Number.isSafeInteger(s.term) && s.term >= 0))
    && (s.roundHostId === undefined || typeof s.roundHostId === 'string')
    && (s.roundId === undefined || typeof s.roundId === 'string')
    && ['lobby', 'question', 'reveal', 'finished'].includes(phase)
    && Number.isSafeInteger(index) && index >= 0
    && Array.isArray(questions) && (phase === 'lobby' ? !questions.length && index === 0 : index < questions.length)
    && questions.every(q => typeof q.id === 'string' && typeof q.categoryId === 'string'
      && ['match', 'order', 'place'].includes(q.kind))
    && (phase === 'question' ? Number.isFinite(s.deadline) : s.deadline === null || Number.isFinite(s.deadline))
    && Array.isArray(settings.categoryIds) && settings.categoryIds.every(id => typeof id === 'string')
    && Number.isSafeInteger(settings.count) && settings.count > 0
    && Number.isFinite(settings.seconds) && settings.seconds > 0
    && (settings.perPlayer === undefined || turnsPerPlayer.includes(settings.perPlayer))
    && (settings.mode === undefined || ['together', 'turns'].includes(settings.mode))
    && [settings.speedBonus, settings.jokers, settings.teams, settings.autoNext].every(v => v === undefined || typeof v === 'boolean')
    && (s.nextAt == null || (phase === 'reveal' && settings.autoNext === true && Number.isFinite(s.nextAt)))
    && Array.isArray(players) && players.some(p => p.id === s.hostId)
    && new Set(players.map(p => p.id)).size === players.length
    && (s.turnPlayerId === null || players.some(p => p.id === s.turnPlayerId))
    && players.every(p => validPlayer(p) && typeof p.connected === 'boolean'
      && Number.isFinite(p.score) && (p.lastPoints === null || Number.isFinite(p.lastPoints))
      && (p.lastAnswer === null || validDetail(p.lastAnswer))
      && (p.perfectRun === undefined || (Number.isSafeInteger(p.perfectRun) && p.perfectRun >= 0))
      && [p.lastBase, p.lastBonus].every(v => v === undefined || Number.isFinite(v))
      && [p.team, p.roundTeam].every(v => v === undefined || teamNames.includes(v))
      && (p.turnsLeft === undefined || (Number.isSafeInteger(p.turnsLeft) && p.turnsLeft >= 0 && p.turnsLeft <= 8))
      && (p.stats === undefined || validStats(p.stats))
      && (p.stake === undefined || (Number.isSafeInteger(p.stake) && p.stake >= 0))
      && [p.stakeWon, p.joinedLate, p.bet, p.betWon, p.jokerUsed, p.lastJoker, p.answered].every(v => v === undefined || typeof v === 'boolean'))
}
