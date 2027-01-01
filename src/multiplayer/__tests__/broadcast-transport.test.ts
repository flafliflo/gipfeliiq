import { describe, expect, it, vi } from 'vitest'
import { createBroadcastTransport } from '../broadcast-transport'

// jsdom kennt BroadcastChannel nicht zuverlässig: einfache Attrappe, die an alle anderen Instanzen sendet
class FakeChannel {
  static all: FakeChannel[] = []
  onmessage: ((e: { data: unknown }) => void) | null = null
  name: string
  constructor(name: string) {
    this.name = name
    FakeChannel.all.push(this)
  }
  postMessage(data: unknown) {
    for (const c of FakeChannel.all) if (c !== this && c.name === this.name) c.onmessage?.({ data })
  }
  close() {
    FakeChannel.all = FakeChannel.all.filter((c) => c !== this)
  }
}

describe('BroadcastChannel-Transport', () => {
  it('meldet Anwesenheit und verteilt Nachrichten zwischen Tabs', () => {
    const make = (name: string) => new FakeChannel(name) as unknown as BroadcastChannel
    const t = createBroadcastTransport(make)
    const presenceA = vi.fn()
    const messagesB = vi.fn()
    const a = t.join('ABCD', { id: 'a', name: 'Anna', color: 'gold' }, { onStatus() {}, onMessage: vi.fn(), onPresence: presenceA })
    t.join('ABCD', { id: 'b', name: 'Ben', color: 'teal' }, { onStatus() {}, onMessage: messagesB, onPresence: vi.fn() })
    expect(presenceA).toHaveBeenLastCalledWith([
      { id: 'a', name: 'Anna', color: 'gold' },
      { id: 'b', name: 'Ben', color: 'teal' },
    ])
    a.send({ type: 'answer', playerId: 'a', index: 0, points: 5 })
    expect(messagesB).toHaveBeenCalledWith({ type: 'answer', playerId: 'a', index: 0, points: 5 })
    expect(t.online).toBe(false)
  })
})
