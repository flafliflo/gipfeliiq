// Adapter für Supabase Realtime: ein Kanal pro Raum, Broadcast für Nachrichten, Presence für Anwesenheit.
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Player } from '../domain/room'
import type { RoomMessage, RoomTransport } from './transport'

export function createSupabaseTransport(client: SupabaseClient): RoomTransport {
  return {
    online: true,
    join(code, me, handlers) {
      const channel = client.channel(`room:${code}`, {
        config: { broadcast: { self: false }, presence: { key: me.id } },
      })

      channel
        .on('broadcast', { event: 'msg' }, ({ payload }) => handlers.onMessage(payload as RoomMessage))
        .on('presence', { event: 'sync' }, () => {
          const state = channel.presenceState<Player>()
          const players = Object.values(state)
            .map((entries) => entries[0])
            .filter(Boolean)
            .map(({ id, name, color }) => ({ id, name, color }))
          handlers.onPresence(players)
        })
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') void channel.track(me)
        })

      return {
        send: (message) => void channel.send({ type: 'broadcast', event: 'msg', payload: message }),
        leave: () => void client.removeChannel(channel),
      }
    },
  }
}
