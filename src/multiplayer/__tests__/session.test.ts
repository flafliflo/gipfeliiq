import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHub } from '../memory-transport'
import { RoomSession } from '../session'

const anna = { id: 'a', name: 'Anna', color: 'gold' }
const ben = { id: 'b', name: 'Ben', color: 'teal' }
const settings = { categoryIds: ['kantone'], count: 2, seconds: 20 }
const questions = [
  { categoryId: 'kantone', kind: 'match' as const, id: 'q1' },
  { categoryId: 'kantone', kind: 'match' as const, id: 'q2' },
]
// Stellt auch Nachrichten zu, die während der Zustellung neu entstehen
const flush = async () => {
  for (let i = 0; i < 5; i++) await vi.advanceTimersByTimeAsync(0)
}

function setup() {
  const hub = createMemoryHub()
  const now = () => Date.now()
  const host = RoomSession.host({ transport: hub.transport(), me: anna, code: 'ABCD', settings, now })
  const guest = RoomSession.guest({ transport: hub.transport(), me: ben, code: 'ABCD', now })
  return { hub, host, guest }
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('RoomSession', () => {
  it('Gast tritt bei und beide sehen dieselbe Lobby', async () => {
    const { host, guest } = setup()
    await flush()
    expect(host.state?.players.map((p) => p.name)).toEqual(['Anna', 'Ben'])
    expect(guest.state?.players.map((p) => p.name)).toEqual(['Anna', 'Ben'])
    expect(guest.isHost).toBe(false)
  })

  it('benachrichtigt Abonnenten bei Änderungen', async () => {
    const { guest } = setup()
    const listener = vi.fn()
    guest.subscribe(listener)
    await flush()
    expect(listener).toHaveBeenCalled()
  })

  it('spielt eine Frage: Start, Antworten, Aufdecken, nächste Frage', async () => {
    const { host, guest } = setup()
    await flush()
    host.start(questions)
    await flush()
    expect(guest.state?.phase).toBe('question')
    guest.answer(0, 60)
    await flush()
    expect(host.state?.players.find((p) => p.id === 'b')?.score).toBe(60)
    host.answer(0, 100)
    await flush()
    expect(guest.state?.phase).toBe('reveal')
    host.next()
    await flush()
    expect(guest.state?.index).toBe(1)
  })

  it('deckt nach Ablauf der Zeit automatisch auf', async () => {
    const { host, guest } = setup()
    await flush()
    host.start(questions)
    await flush()
    await vi.advanceTimersByTimeAsync(20_000)
    await flush()
    expect(guest.state?.phase).toBe('reveal')
  })

  it('markiert Spieler, die gehen, als getrennt', async () => {
    const { host, guest } = setup()
    await flush()
    guest.leave()
    await flush()
    expect(host.state?.players.find((p) => p.id === 'b')?.connected).toBe(false)
  })

  it('merkt, wenn der Host weg ist', async () => {
    const { host, guest } = setup()
    await flush()
    expect(guest.hostPresent).toBe(true)
    host.leave()
    await flush()
    expect(guest.hostPresent).toBe(false)
  })

  it('Gäste können nicht starten', async () => {
    const { guest } = setup()
    await flush()
    guest.start(questions)
    await flush()
    expect(guest.state?.phase).toBe('lobby')
  })
})

describe('RoomSession mit synchronem Transport', () => {
  it('stürzt nicht ab, wenn die Anwesenheit schon während join() gemeldet wird', () => {
    const sent: unknown[] = []
    const syncTransport = {
      online: false,
      join(_code: string, me: typeof anna, handlers: { onPresence: (p: (typeof anna)[]) => void }) {
        handlers.onPresence([me])
        return { send: (m: unknown) => sent.push(m), leave: () => {} }
      },
    }
    expect(() => RoomSession.host({ transport: syncTransport, me: anna, code: 'ABCD', settings })).not.toThrow()
  })
})
