// Adapter für Supabase Realtime: ein Kanal pro Raum, Broadcast für Nachrichten, Presence für Anwesenheit.
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Presence, RoomMessage, RoomTransport } from './transport'

export function createSupabaseTransport(client: SupabaseClient): RoomTransport {
  return {
    online: true,
    join(code, me, handlers) {
      let closed = false
      let retry: ReturnType<typeof setTimeout> | undefined
      let channel: ReturnType<typeof client.channel>

      function connect() {
        channel = client.channel('room:' + code, {
          config: { broadcast: { self: false }, presence: { key: me.id } },
        })
        const current = channel
        const active = () => !closed && current === channel && !retry
        channel
          .on('broadcast', { event: 'msg' }, ({ payload }) => {
            if (active()) handlers.onMessage(payload as RoomMessage)
          })
          .on('presence', { event: 'sync' }, () => {
            if (!active()) return
            const players = Object.values(current.presenceState<Presence>())
              .map(entries => entries.find(p => p?.host === true) ?? entries[0])
              .filter(Boolean)
              .map(({ id, name, color, host, screen }) => ({ id, name, color, host, screen }))
            handlers.onPresence(players)
          })
          .subscribe(status => {
            if (!active()) return
            if (status === 'SUBSCRIBED') void current.track(me)
            // Bei Fehlern verbindet Phoenix selbst neu. Geschlossene Kanäle werden entfernt.
            if (status === 'CLOSED') {
              retry = setTimeout(() => {
                retry = undefined
                connect()
              }, 1000)
            }
            handlers.onStatus(status === 'SUBSCRIBED')
          })
      }
      connect()

      return {
        setHost(host) {
          me = { ...me, host }
          void channel.track(me)
        },
        send: message => void channel.send({ type: 'broadcast', event: 'msg', payload: message }),
        leave() {
          closed = true
          clearTimeout(retry)
          void client.removeChannel(channel)
        },
      }
    },
  }
}
