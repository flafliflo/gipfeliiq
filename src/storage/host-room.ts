import { validState, safePlayer, type RoomState } from '../domain/room'

const KEY = 'gipfeliiq.host'
type Port = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export interface HostRoomStore {
  load(code: string, playerId: string, now: number): RoomState | null
  save(state: RoomState, savedAt: number): void
  clear(): void
}

export function createHostRoom(storage?: Port): HostRoomStore {
  const port = () => storage ?? globalThis.sessionStorage
  return {
    load(code, playerId, now) {
      try {
        const saved = JSON.parse(port().getItem(KEY) ?? 'null')
        if (saved?.code === code && saved.playerId === playerId && Number.isFinite(saved.savedAt)
          && saved.savedAt <= now && now - saved.savedAt <= 7200000
          && saved.state.code === code && saved.state.hostId === playerId && validState(saved.state)) return {
            ...saved.state, players: saved.state.players.map(safePlayer),
          }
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
