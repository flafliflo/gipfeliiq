// Adapter ohne Server: verbindet Tabs im selben Browser über BroadcastChannel.
// Praktisch zum Entwickeln und Testen, solange kein Supabase-Projekt eingerichtet ist.
import type { Player } from '../domain/room'
import type { RoomMessage, RoomTransport } from './transport'

type Envelope =
  | { kind: 'hello'; player: Player; reply: boolean }
  | { kind: 'bye'; playerId: string }
  | { kind: 'msg'; message: RoomMessage }

export function createBroadcastTransport(
  makeChannel: (name: string) => BroadcastChannel = (name) => new BroadcastChannel(name),
): RoomTransport {
  return {
    online: false,
    join(code, me, handlers) {
      const channel = makeChannel(`gipfeliiq:${code}`)
      const members = new Map<string, Player>([[me.id, me]])
      const emit = () => handlers.onPresence([...members.values()])
      const post = (data: Envelope) => channel.postMessage(data)

      channel.onmessage = (event: MessageEvent<Envelope> | { data: Envelope }) => {
        const data = event.data
        if (data.kind === 'hello') {
          const isNew = !members.has(data.player.id)
          members.set(data.player.id, data.player)
          // Neue Tabs bekommen eine Antwort, damit sie uns auch kennen (ohne Endlosschleife)
          if (isNew && !data.reply) post({ kind: 'hello', player: me, reply: true })
          emit()
        } else if (data.kind === 'bye') {
          members.delete(data.playerId)
          emit()
        } else {
          handlers.onMessage(data.message)
        }
      }

      const bye = () => post({ kind: 'bye', playerId: me.id })
      globalThis.addEventListener?.('pagehide', bye)
      post({ kind: 'hello', player: me, reply: false })
      emit()

      return {
        send: (message) => post({ kind: 'msg', message }),
        leave() {
          bye()
          globalThis.removeEventListener?.('pagehide', bye)
          channel.close()
        },
      }
    },
  }
}
