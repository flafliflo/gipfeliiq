// Adapter ohne Server: verbindet Tabs im selben Browser über BroadcastChannel.
// Praktisch zum Entwickeln und Testen, solange kein Supabase-Projekt eingerichtet ist.
import type { Presence, RoomMessage, RoomTransport } from './transport'

type Envelope =
  | { kind: 'hello'; player: Presence; tab: string; reply: boolean }
  | { kind: 'bye'; tab: string }
  | { kind: 'msg'; message: RoomMessage }

export function createBroadcastTransport(
  makeChannel: (name: string) => BroadcastChannel = (name) => new BroadcastChannel(name),
): RoomTransport {
  return {
    online: false,
    join(code, me, handlers) {
      const channel = makeChannel(`gipfeliiq:${code}`)
      const tab = crypto.randomUUID()
      let closed = false
      void Promise.resolve().then(() => { if (!closed) handlers.onStatus(true) })
      const members = new Map<string, Presence>([[tab, me]])
      const emit = () => handlers.onPresence([...members.values()])
      const post = (data: Envelope) => channel.postMessage(data)

      channel.onmessage = (event: MessageEvent<Envelope> | { data: Envelope }) => {
        const data = event.data
        if (data.kind === 'hello') {
          members.set(data.tab, data.player)
          // Neue Tabs bekommen eine Antwort, damit sie uns auch kennen (ohne Endlosschleife)
          if (!data.reply) post({ kind: 'hello', tab, player: me, reply: true })
          emit()
        } else if (data.kind === 'bye') {
          members.delete(data.tab)
          emit()
        } else {
          handlers.onMessage(data.message)
        }
      }

      const bye = () => post({ kind: 'bye', tab })
      globalThis.addEventListener?.('pagehide', bye)
      post({ kind: 'hello', tab, player: me, reply: false })
      emit()

      return {
        setHost(host) {
          me = { ...me, host }
          post({ kind: 'hello', tab, player: me, reply: true })
          members.set(tab, me)
          emit()
        },
        send: (message) => post({ kind: 'msg', message }),
        leave() {
          closed = true
          bye()
          globalThis.removeEventListener?.('pagehide', bye)
          channel.close()
        },
      }
    },
  }
}
