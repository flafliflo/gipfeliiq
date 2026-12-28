import { validDetail, validPlayer, teamNames, type RoomState } from '../domain/room'

const KEY = 'gipfeliiq.host'
type Port = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export interface HostRoomStore {
  load(code: string, playerId: string, now: number): RoomState | null
  save(state: RoomState, savedAt: number): void
  clear(): void
}

function validState(s: RoomState) {
  const { settings, players, questions, index, phase } = s
  return Number.isSafeInteger(s.version) && s.version > 0 && s.version < Number.MAX_SAFE_INTEGER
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
    && (settings.mode === undefined || ['together', 'turns'].includes(settings.mode))
    && [settings.speedBonus, settings.jokers, settings.teams].every(v => v === undefined || typeof v === 'boolean')
    && Array.isArray(players) && players.some(p => p.id === s.hostId)
    && new Set(players.map(p => p.id)).size === players.length
    && (s.turnPlayerId === null || players.some(p => p.id === s.turnPlayerId))
    && players.every(p => validPlayer(p) && typeof p.connected === 'boolean'
      && Number.isFinite(p.score) && (p.lastPoints === null || Number.isFinite(p.lastPoints))
      && (p.lastAnswer === null || validDetail(p.lastAnswer))
      && (p.perfectRun === undefined || (Number.isSafeInteger(p.perfectRun) && p.perfectRun >= 0))
      && [p.lastBase, p.lastBonus].every(v => v === undefined || Number.isFinite(v))
      && [p.team, p.roundTeam].every(v => v === undefined || teamNames.includes(v))
      && [p.jokerUsed, p.lastJoker, p.answered].every(v => v === undefined || typeof v === 'boolean'))
}

export function createHostRoom(storage?: Port): HostRoomStore {
  const port = () => storage ?? globalThis.sessionStorage
  return {
    load(code, playerId, now) {
      try {
        const saved = JSON.parse(port().getItem(KEY) ?? 'null')
        if (saved?.code === code && saved.playerId === playerId && Number.isFinite(saved.savedAt)
          && saved.savedAt <= now && now - saved.savedAt <= 7200000
          && saved.state.code === code && saved.state.hostId === playerId && validState(saved.state)) return saved.state
      } catch {
        // Ein unlesbarer Spielstand gilt als fehlend.
      }
      return null
    },
    save(state, savedAt) {
      try {
        port().setItem(KEY, JSON.stringify({ code: state.code, playerId: state.hostId, savedAt, state }))
      } catch {
        // Spielen bleibt auch ohne freien Speicher möglich.
      }
    },
    clear() {
      try {
        port().removeItem(KEY)
      } catch {
        // Speicher gesperrt
      }
    },
  }
}

export function createMemoryHostRoom() {
  let raw: string | null = null
  return createHostRoom({
    getItem: () => raw,
    setItem: (_, value) => { raw = value },
    removeItem: () => { raw = null },
  })
}
