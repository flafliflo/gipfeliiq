import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHub } from '../memory-transport'
import { RoomSession } from '../session'
import { createMemoryHostRoom } from '../../storage/host-room'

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
  it.each([[1, 9000], [5, 12000]])('geht mit %i Personen auch nach Pause und Neuladen weiter', async (count, delay) => {
    const hub = createMemoryHub()
    const options = { transport: hub.transport(), me: anna, code: 'ABCD', settings, store: createMemoryHostRoom() }
    const host = RoomSession.host(options)
    for (let i = 1; i < count; i++) RoomSession.guest({ ...options, me: { ...ben, id: String(i) } })
    await flush()
    host.start(questions)
    host.reveal()
    expect(host.state?.nextAt).toBe(Date.now() + delay)
    host.togglePause()
    await vi.advanceTimersByTimeAsync(delay)
    expect(host.state?.phase).toBe('reveal')
    host.togglePause()
    await vi.advanceTimersByTimeAsync(1000)
    host.disconnect()
    const resumed = RoomSession.resume(options)
    await vi.advanceTimersByTimeAsync(delay - 1001)
    expect(resumed.state?.index).toBe(0)
    await vi.advanceTimersByTimeAsync(1)
    expect(resumed.state?.index).toBe(1)
    resumed.reveal()
    await vi.advanceTimersByTimeAsync(delay * 2)
    expect(resumed.state?.phase).toBe('finished')
  })

  it('bündelt zehn Antworten und deckt sofort auf', async () => {
    const hub = createMemoryHub()
    const transport = hub.transport()
    const send = vi.fn()
    const join = transport.join
    transport.join = (...args) => {
      const connection = join(...args)
      return { ...connection, send: message => { send(message); connection.send(message) } }
    }
    const host = RoomSession.host({ transport, me: anna, code: 'ABCD', settings })
    const guests = Array.from({ length: 9 }, (_, i) =>
      RoomSession.guest({ transport: hub.transport(), code: 'ABCD', me: { ...ben, id: String(i) } }))
    await flush()
    host.start(questions)
    await flush()
    send.mockClear()
    host.answer(0, 50)
    guests.forEach(g => g.answer(0, 50))
    await flush()
    expect(guests[0].state?.phase).toBe('reveal')
    await vi.advanceTimersByTimeAsync(200)
    expect(send.mock.calls.length).toBeLessThanOrEqual(3)
  })

  it('zählt nach dem Aufwachen keine verspätete Antwort', async () => {
    const { host } = setup()
    await flush()
    host.start(questions)
    vi.setSystemTime(host.state!.deadline! + 2000)
    host.answer(0, 100)
    expect(host.state?.players[0].score).toBe(0)
  })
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
    await vi.advanceTimersByTimeAsync(20_499)
    expect(guest.state?.phase).toBe('question')
    await vi.advanceTimersByTimeAsync(1)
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

  it('hält sich als Host nie selbst für getrennt', async () => {
    // Der eigene Einladungslink in einem zweiten Tab meldet beim Schliessen dieselbe Spieler-ID ab.
    let report = (_players: (typeof anna)[]) => {}
    const host = RoomSession.host({
      me: anna,
      code: 'ABCD',
      settings,
      transport: {
        online: true,
        join: (_code, _me, handlers) => {
          report = handlers.onPresence
          return { setHost() {}, send: () => {}, leave: () => {} }
        },
      },
    })
    report([anna, ben])
    report([ben])
    expect(host.state?.players.map((p) => p.connected)).toEqual([true, true])
    host.leave()
  })

  it('merkt, wenn der Host weg ist', async () => {
    const { host, guest } = setup()
    await flush()
    expect(guest.hostPresent).toBe(true)
    host.disconnect()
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
        return { setHost() {}, send: (m: unknown) => sent.push(m), leave: () => {} }
      },
    }
    expect(() => RoomSession.host({ transport: syncTransport, me: anna, code: 'ABCD', settings })).not.toThrow()
  })
})

describe('RoomSession: Antworten und Zuschauen', () => {
  it('schickt die Antwort eines Gasts mit, sodass alle sie sehen', async () => {
    const { host, guest } = setup()
    await flush()
    host.start(questions)
    await flush()
    guest.answer(0, 40, { kind: 'order', order: ['A', 'B'] })
    await flush()
    expect(host.state?.players.find((p) => p.id === 'b')?.lastAnswer).toEqual({ kind: 'order', order: ['A', 'B'] })
    await vi.advanceTimersByTimeAsync(199)
    expect(guest.state?.players[1].lastAnswer).toBeNull()
    await vi.advanceTimersByTimeAsync(1)
    expect(guest.state?.players.find((p) => p.id === 'b')?.lastAnswer).toEqual({ kind: 'order', order: ['A', 'B'] })
  })

  it('zeigt Zuschauern den Zwischenstand des Spielers, der gerade dran ist', async () => {
    const hub = createMemoryHub()
    const host = RoomSession.host({ transport: hub.transport(), me: anna, code: 'ABCD', settings: { ...settings, mode: 'turns' } })
    const guest = RoomSession.guest({ transport: hub.transport(), me: ben, code: 'ABCD' })
    await flush()
    host.start(questions)
    await flush()
    const draft = { kind: 'place' as const, lat: 46, lon: 7 }
    host.sendDraft(0, draft)
    await flush()
    expect(guest.draft).toEqual({ playerId: 'a', index: 0, detail: draft })
    // Nach der nächsten Frage gilt der alte Zwischenstand nicht mehr
    host.answer(0, 10)
    await flush()
    host.next()
    await flush()
    expect(guest.draft).toBeNull()
  })
})

it.each(['together', 'turns'] as const)('Teamwechsel und Joker über den Host (%s)', async (mode) => {
  const { host, guest } = setup()
  await flush()
  host.updateSettings({ ...settings, teams: true, jokers: true, speedBonus: true, mode })
  await flush()
  guest.switchTeam('Steinböcke')
  await flush()
  expect(host.state?.players[1].team).toBe('Steinböcke')
  host.switchTeam('Murmeltiere')
  host.start(questions)
  host.answer(0, 10)
  if (mode === 'turns') host.next()
  await vi.advanceTimersByTimeAsync(10000)
  guest.answer(mode === 'turns' ? 1 : 0, 100, undefined, true)
  await flush()
  expect(guest.state?.players[1].score).toBe(250)
  expect(guest.state).toEqual(host.state)
  host.leave()
  guest.leave()
})

it('ignoriert die mitgeschickte Uhrzeit', async () => {
  const { host, hub, guest } = setup()
  const peer = hub.transport().join('ABCD', { ...ben, id: 'c' }, { onStatus() {}, onPresence() {}, onMessage() {} })
  await flush()
  host.updateSettings({ ...settings, speedBonus: true })
  host.start(questions)
  await vi.advanceTimersByTimeAsync(10000)
  peer.send({ type: 'answer', playerId: 'c', index: 0, points: 100, now: 0 } as never)
  await flush()
  expect(host.state?.players.find((p) => p.id === 'c')?.score).toBe(125)
  peer.leave()
  guest.leave()
  host.leave()
})

it('ignoriert fehlerhafte Nachrichten und mischt mit vorgegebenem Zufall', async () => {
  const { hub, host, guest } = setup()
  const peer = hub.transport().join('ABCD', { ...ben, id: 'c' }, { onStatus() {}, onPresence() {}, onMessage() {} })
  await flush()
  host.updateSettings({ ...settings, teams: true })
  host.shuffleTeams(() => 0)
  await flush()
  expect(guest.state?.players.map((p) => p.team)).toEqual(['Steinböcke', 'Steinböcke', 'Murmeltiere'])
  const before = host.state
  for (const message of [null, {}, { type: 'state', state: { code: 'ABCD' } }, { type: 'team', playerId: 'c', team: 1 }]) {
    peer.send(message as never)
  }
  await flush()
  expect(host.state).toBe(before)
  expect(guest.state).toEqual(before)
  peer.leave()
  guest.leave()
  host.leave()
})

it('zählt Bildschirme weder vor noch nach dem Start', async () => {
  const { hub, host, guest } = setup()
  const watch = () => RoomSession.watch({ transport: hub.transport(), code: 'ABCD' })
  const first = watch()
  await flush()
  expect(first.state?.players).toHaveLength(2)
  host.start(questions)
  host.answer(0, 10)
  const second = watch()
  await flush()
  second.answer(0, 100)
  expect(second.present).toHaveLength(2)
  expect(second.state?.players.filter(p => p.lastPoints !== null)).toHaveLength(1)
  expect(host.state?.phase).toBe('question')
  guest.answer(0, 20)
  await flush()
  expect(first.state?.phase).toBe('reveal')
  expect(second.state?.phase).toBe('reveal')
})

it('folgt auf dem Bildschirm der neuesten Version nach einem Hostwechsel', async () => {
  const { hub, host } = setup()
  const tv = RoomSession.watch({ transport: hub.transport(), code: 'ABCD' })
  await flush()
  const next = { ...host.state!, term: 1, version: host.state!.version + 1, hostId: ben.id }
  const sender = hub.transport().join('ABCD', ben, { onMessage() {}, onPresence() {}, onStatus() {} })
  sender.send({ type: 'state', state: next })
  await flush()
  expect(tv.state?.hostId).toBe(ben.id)
  expect(tv.isHost).toBe(false)
})

it('lässt den Bildschirm nur nach dem Stand fragen, aber nie mitspielen', async () => {
  const { hub, host } = setup()
  const seen: string[] = []
  hub.transport().join('ABCD', ben, { onMessage: m => { seen.push(m.type) }, onPresence() {}, onStatus() {} })
  const tv = RoomSession.watch({ transport: hub.transport(), code: 'ABCD' })
  await flush()
  seen.length = 0
  vi.stubGlobal('document', { hidden: false, addEventListener() {}, removeEventListener() {} })
  tv['wake']()
  vi.unstubAllGlobals()
  tv.leave()
  await flush()
  expect(seen).toContain('sync')
  expect(seen).not.toContain('leave')
  expect(host.state?.players.map(p => p.id)).not.toContain(tv.me.id)
})

it.each(['question','vote','stake'])('übergibt bei %s und bestätigt den nächsten Schritt', async phase => {
  const { host, guest } = setup()
  await flush()
  host.updateSettings({ ...settings, party: true, finale: true })
  host.start([{ ...questions[0], kind: 'bluff', party: { prompt: 'Ort?', answer: 'Bern', decoys: ['Zug'] } }, questions[1]])
  await flush()
  if (phase !== 'question') {
    host.answer(0,0,{ kind: 'lie', text: 'Chur' })
    guest.answer(0,0,{ kind: 'lie', text: 'Genf' })
    await flush()
    guest.answer(0,0,{ kind: 'vote', option: guest.state!.options!.findIndex(o => o.text === 'Bern') })
    await flush()
    expect(host.state!.players[1].lastAnswer?.kind).toBe('vote')
    if (phase === 'stake') {
      host.reveal()
      host.next()
      await flush()
    }
  }
  expect(host.state?.phase).toBe(phase)
  host.leave()
  await flush()
  expect(guest.isHost).toBe(true)
  if (phase === 'stake') guest.stake(100)
  else if (phase === 'question') guest.answer(0,0,{ kind: 'lie', text: 'Genf' })
  expect(guest.state?.phase).toBe(phase === 'stake' ? 'question' : phase === 'vote' ? 'reveal' : 'vote')
  guest.disconnect()
})

it('wiederholt einen verlorenen Einsatz und beendet jeden Schritt zur eigenen Frist', async () => {
  const transport = createMemoryHub().transport()
  const host = RoomSession.host({ transport, code: 'ABCD', me: anna, settings: { ...settings, party: true, finale: true } })
  const join = transport.join
  let sent = 0
  const guest = RoomSession.guest({ code: 'ABCD', me: ben, transport: { ...transport, join(...args) {
    const connection = join(...args)
    return { ...connection, send(message) {
      if (message.type === 'stake' && ++sent === 1) return
      connection.send(message)
    } }
  } } })
  await flush()
  host.start([{ ...questions[0], kind: 'bluff', party: { prompt: 'Ort?', answer: 'Bern', decoys: ['Zug'] } }, questions[1]])
  await vi.advanceTimersByTimeAsync(45500)
  expect(guest.state?.phase).toBe('vote')
  await vi.advanceTimersByTimeAsync(25500)
  expect(host.state?.phase).toBe('reveal')
  host.next()
  await flush()
  guest.stake(25)
  await vi.advanceTimersByTimeAsync(15500)
  expect(sent).toBe(2)
  expect(guest.state?.phase).toBe('question')
  expect(host.state?.players.map(p => p.stake)).toEqual([0,13])
  expect(host.localDeadline).toBe(Date.now() + 20000)
  host.disconnect()
  guest.disconnect()
})
