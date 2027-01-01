// In-Memory-Adapter für Tests: alle Teilnehmer im selben Prozess, Zustellung asynchron (wie im Netz).
import type { Presence, RoomHandlers, RoomTransport } from './transport'

interface Member {
  player: Presence
  handlers: RoomHandlers
}

export function createMemoryHub() {
  const rooms = new Map<string, Member[]>()
  // Microtask statt setTimeout: asynchron wie im Netz, aber unabhängig von Fake-Timern in Tests
  const later = (fn: () => void) => void Promise.resolve().then(fn)

  function announce(code: string) {
    const members = [...(rooms.get(code) ?? [])]
    const players = members.map((m) => m.player)
    later(() => members.forEach((m) => m.handlers.onPresence(players)))
  }

  function transport(): RoomTransport {
    return {
      online: false,
      join(code, me, handlers) {
        const member = { player: me, handlers }
        rooms.set(code, [...(rooms.get(code) ?? []), member])
        later(() => {
          if (rooms.get(code)?.includes(member)) handlers.onStatus(true)
        })
        announce(code)
        return {
          setHost(host) {
            member.player = { ...me, host }
            announce(code)
          },
          send(message) {
            const others = (rooms.get(code) ?? []).filter((m) => m !== member)
            later(() => others.forEach((m) => m.handlers.onMessage(message)))
          },
          leave() {
            rooms.set(code, (rooms.get(code) ?? []).filter((m) => m !== member))
            announce(code)
          },
        }
      },
    }
  }

  return { transport }
}
