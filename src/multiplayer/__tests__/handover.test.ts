import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createMemoryHostRoom } from '../../storage/host-room'
import { createMemoryHub } from '../memory-transport'
import { RoomSession } from '../session'
import type { RoomTransport } from '../transport'

const tick = (ms = 0) => vi.advanceTimersByTimeAsync(ms)
const q = { categoryId: 'test', kind: 'match' as const, id: '1' }
const settings = { categoryIds: ['test'], count: 1, seconds: 30 }
beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

async function room() {
  const transport = createMemoryHub().transport()
  const options = (id: string) => ({
    transport, code: 'ABCD', me: { id, name: id, color: 'gold' },
    store: createMemoryHostRoom(), now: () => Date.now() + (id === 'a' ? -90000 : 0),
  })
  const original = options('h')
  const host = RoomSession.host({ ...original, settings })
  const peers = ['a', 'b', 'c', 'd'].map(options)
  const guests = peers.map(peer => RoomSession.guest(peer))
  await tick()
  return { host, original, guests, options, peers }
}

it.each(['lobby', 'question', 'reveal'])('übergibt in %s bis zum Podest', async phase => {
  const { host, guests: [a, b] } = await room()
  if (phase !== 'lobby') host.start([q])
  if (phase === 'reveal') {
    host.answer(0, 40)
    host.reveal()
  }
  await tick()
  host.leave()
  if (phase === 'question') a.answer(0, 40)
  await tick()
  expect(a.isHost).toBe(true)
  if (phase === 'lobby') {
    a.start([q])
    a.answer(0, 40)
  }
  await tick(200)
  if (phase !== 'reveal') {
    expect(b.localDeadline).toBe(Date.now() + 29800)
    await tick(30299)
    expect(b.state?.phase).toBe('question')
    await tick(1)
  }
  expect(b.localNextAt).toBe(Date.now() + (phase === 'reveal' ? 11800 : 9000))
  await tick(12000)
  expect(b.state?.phase).toBe('finished')
  expect(b.state?.players.reduce((sum, p) => sum + p.score, 0)).toBe(40)
})

it.each(['question', 'reveal'])('ersetzt verschwundenen Host in %s und stuft Rückkehrer zurück', async phase => {
  const { host, original, guests, options } = await room()
  host.start([q])
  if (phase === 'reveal') host.reveal()
  await tick()
  host.disconnect()
  const late = RoomSession.guest(options('e'))
  await tick(7999)
  expect(late.state).toBeNull()
  await tick(1)
  expect(guests.filter(g => g.isHost).map(g => g.me.id)).toEqual(['a'])
  expect(late.state?.hostId).toBe('a')
  const back = RoomSession.resume(original)
  await tick()
  expect(back.isHost).toBe(false)
  expect(back.state).toEqual(late.state)
  expect(original.store.load('ABCD', 'h', Date.now())).toBeNull()
  expect(back.state?.phase).toBe(phase)
})

it('überspringt einen schlafenden Nachfolger', async () => {
  const { host, guests: [a, b] } = await room()
  a.online = false
  host.disconnect()
  await tick(11999)
  expect(b.isHost).toBe(false)
  await tick(1)
  expect(b.isHost).toBe(true)
})

it('einigt sich bei gleichem Term unabhängig von der Version', async () => {
  const { host, guests, options } = await room()
  host.updateSettings({ ...settings, seconds: 50 })
  const rival = RoomSession.host({ ...options('f'), settings })
  await tick()
  expect([host, ...guests, rival].filter(p => p.isHost)).toEqual([rival])
  for (const p of [host, ...guests]) expect(p.state).toEqual(rival.state)
})

it('wartet erst ab der nächsten Frage auf neue Spieler und entfernt Abwesende', async () => {
  const { host, guests, options } = await room()
  host.start([q, q])
  const late = RoomSession.guest(options('e'))
  const submit = (index: number) => [host, ...guests].forEach(p => p.answer(index, 5))
  await tick()
  submit(0)
  await tick()
  expect(host.state?.phase).toBe('reveal')
  host.next()
  await tick()
  submit(1)
  await tick()
  expect(host.state?.phase).toBe('question')
  late.answer(1, 20)
  await tick()
  late.leave()
  await tick()
  host.next()
  expect(host.state?.players.at(-1)?.score).toBe(20)
  host.lobby()
  expect(host.state?.players).toHaveLength(5)
  guests[0].leave()
  await tick()
  host.start([q])
  expect(host.state?.players).toHaveLength(4)
})

it('nummeriert gleiche Namen auch nach erneutem Beitritt', async () => {
  const { host, options } = await room()
  const join = (id: string) => RoomSession.guest({ ...options(id), me: { id, name: 'x'.repeat(20), color: 'rose' } })
  join('x')
  const second = join('y')
  await tick()
  second.leave()
  await tick()
  join('y')
  await tick()
  expect(host.state?.players.at(-1)?.name).toBe('x'.repeat(18) + ' 2')
})

it('wechselt bei gruppierten Teams bis die Züge aufgebraucht sind', async () => {
  const { host } = await room()
  host.updateSettings({ ...settings, teams: true, mode: 'turns' })
  host.shuffleTeams(() => 0.99)
  host.switchTeam('Murmeltiere')
  host.start(Array(10).fill(q))
  const teams = []
  for (let i = 0; i < 10; i++) {
    teams.push(host.state?.players.find(p => p.id === host.state?.turnPlayerId)?.team)
    host.reveal()
    host.next()
  }
  expect(teams.slice(0, 8)).toEqual(Array(4).fill(['Murmeltiere', 'Steinböcke']).flat())
})

it.each(['question', 'reveal'])('übernimmt bei eingefrorener Uhr in %s trotz Anwesenheit', async phase => {
  const { host, guests: [a, b] } = await room()
  host.start([q])
  if (phase === 'reveal') host.reveal()
  await tick()
  vi.spyOn(host, 'reveal').mockImplementation(() => {})
  vi.spyOn(host, 'next').mockImplementation(() => {})
  await tick(phase === 'question' ? 36000 : 18000)
  expect(a.isHost).toBe(false)
  await tick(1)
  expect(a.isHost).toBe(true)
  expect(host.isHost).toBe(false)
  expect(b.state?.phase).toBe(phase === 'question' ? 'reveal' : 'finished')
  expect(b.state?.term).toBe(1)
})

it('bestätigt beide ausstehenden Antworten genau einmal und speichert die neue Uhr', async () => {
  const { host, guests: [a, b], peers } = await room()
  host.start([q])
  await tick()
  host.disconnect()
  a.answer(0, 30)
  b.answer(0, 50)
  await tick(10500)
  expect(b.state?.players.map(p => p.score)).toEqual([0, 30, 50, 0, 0])
  expect(b.localDeadline).toBe(Date.now() + 19500)
  expect(a.state?.players[0].connected).toBe(false)
  expect(peers[0].store.load('ABCD', 'a', peers[0].now())).toEqual(a.state)
})

it('rettet eine vor Ablauf gesendete Antwort auch bei später Übernahme', async () => {
  const { host, guests: [a, b] } = await room()
  host.start([q])
  await tick(29000)
  host.disconnect()
  b.answer(0, 65)
  await tick(8000)
  expect(a.state?.phase).toBe('reveal')
  expect(b.state?.players[2].score).toBe(65)
})

it('sendet beim Wiederverbinden keinen alten Stand und behält die Punkte', async () => {
  const { host, original, guests: [a] } = await room()
  host.start([q])
  host.answer(0, 70)
  await tick()
  host.disconnect()
  await tick(8000)
  const send = vi.fn()
  const join = original.transport.join
  original.transport.join = (...args) => {
    const connection = join(...args)
    return { ...connection, send: message => { send(message); connection.send(message) } }
  }
  const back = RoomSession.resume(original)
  back.reveal()
  await tick()
  expect(send).not.toHaveBeenCalled()
  expect(back.state?.players[0].score).toBe(70)
  expect(back.state?.phase).toBe('question')
  expect(a.present.filter(p => p.host).map(p => p.id)).toEqual(['a'])
})

/** Ein Handy, das einschlafen kann: in dieser Zeit kommt nichts an und geht nichts raus. */
function sleepy(transport: RoomTransport) {
  const phone = { deaf: false, mute: false }
  const sleeping: RoomTransport = {
    online: true,
    join(code, me, handlers) {
      const connection = transport.join(code, me, {
        ...handlers,
        onMessage: m => { if (!phone.deaf) handlers.onMessage(m) },
        onPresence: p => { if (!phone.deaf) handlers.onPresence(p) },
      })
      return { ...connection, send: m => { if (!phone.mute) connection.send(m) } }
    },
  }
  return { phone, transport: sleeping }
}

it.each([
  ['hört nach dem Aufwachen wieder', false],
  ['hat nach dem Aufwachen noch keine Verbindung', true],
])('setzt die Runde nicht zurück, wenn ein Gast %s', async (_, dead) => {
  const hub = createMemoryHub().transport()
  const { phone, transport } = sleepy(hub)
  const me = (id: string) => ({ code: 'ABCD', me: { id, name: id, color: 'gold' } })
  const host = RoomSession.host({ ...me('h'), transport: hub, settings: { ...settings, autoNext: false } })
  const guest = RoomSession.guest({ ...me('a'), transport })
  const other = RoomSession.guest({ ...me('b'), transport: hub })
  await tick()
  host.start([q, q, q])
  await tick()
  Object.assign(phone, { deaf: true, mute: true })
  for (const p of [host, other]) p.answer(0, 40)
  await tick(1000)
  host.reveal()
  host.next()
  await tick(34000)
  expect(host.state).toMatchObject({ index: 1, phase: 'reveal' })
  if (!dead) Object.assign(phone, { deaf: false, mute: false })
  await tick(6000)
  expect(guest.isHost).toBe(false)
  Object.assign(phone, { deaf: false, mute: false })
  await tick(3000)
  expect(host.isHost).toBe(true)
  for (const p of [guest, other]) expect(p.state).toEqual(host.state)
  expect(host.state).toMatchObject({ index: 1, phase: 'reveal' })
})

it('behält zu zweit den neueren Stand des Hosts', async () => {
  const hub = createMemoryHub().transport()
  const { phone, transport } = sleepy(hub)
  const me = (id: string) => ({ code: 'ABCD', me: { id, name: id, color: 'gold' } })
  const host = RoomSession.host({ ...me('h'), transport: hub, settings: { ...settings, autoNext: false } })
  const guest = RoomSession.guest({ ...me('a'), transport })
  await tick()
  host.start([q, q, q])
  await tick()
  Object.assign(phone, { deaf: true, mute: true })
  host.answer(0, 40)
  host.reveal()
  host.next()
  host.answer(1, 40)
  host.reveal()
  host.next()
  await tick(40000)
  expect(guest.isHost).toBe(true)
  Object.assign(phone, { deaf: false, mute: false })
  guest.next()
  await tick()
  expect([host.isHost, guest.isHost]).toEqual([true, false])
  expect(host.state?.index).toBe(2)
  expect(guest.state).toEqual(host.state)
})
