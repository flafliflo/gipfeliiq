import { expect, it, vi } from 'vitest'
import { createSupabaseTransport } from '../supabase-transport'

it('meldet den Status, erneuert die Präsenz und ersetzt geschlossene Kanäle', () => {
  vi.useFakeTimers()
  try {
    let status!: (value: string) => void
    let sync!: () => void
    const me = { id: 'a', name: 'Anna', color: 'gold' }
    const host = { ...me, host: true }
    const channel = {
      on(type: string, _: unknown, callback: () => void) {
        if (type === 'presence') sync = callback
        return this
      },
      subscribe(callback: typeof status) { status = callback },
      track: vi.fn(),
      presenceState: () => ({ a: [me, host] }),
    }
    const client = { channel: vi.fn(() => channel), removeChannel: vi.fn() }
    const onStatus = vi.fn()
    const onPresence = vi.fn()
    const connection = createSupabaseTransport(client as never).join('TEST', host, { onMessage() {}, onStatus, onPresence })
    for (const value of ['SUBSCRIBED', 'CHANNEL_ERROR', 'TIMED_OUT', 'SUBSCRIBED', 'CLOSED']) status(value)
    vi.advanceTimersByTime(2000)
    expect(client.channel).toHaveBeenCalledTimes(2)
    status('SUBSCRIBED')
    sync()
    expect(onPresence).toHaveBeenCalledWith([host])
    connection.leave()
    status('SUBSCRIBED')
    status('CLOSED')
    expect(channel.track).toHaveBeenCalledTimes(3)
    expect(onStatus.mock.calls.flat()).toEqual([true, false, false, true, false, true])
    expect(vi.getTimerCount()).toBe(0)
  } finally { vi.useRealTimers() }
})
