import { afterEach, expect, it, vi } from 'vitest'
import { createMemoryHostRoom, createHostRoom } from '../../storage/host-room'
import { createMemoryHub } from '../memory-transport'
import { RoomSession } from '../session'
import type { RoomHandlers, RoomMessage, RoomTransport } from '../transport'

const me = { id: 'a', name: 'Anna', color: 'gold' }
const ben = { ...me, id: 'b', name: 'Ben' }
const settings = { categoryIds: ['c'], count: 1, seconds: 30, jokers: true }
const question = { categoryId: 'c', id: 'q', kind: 'match' as const }
const settle = async () => { await Promise.resolve(); await Promise.resolve() }

async function setup() {
  vi.useFakeTimers()
  const options = { code: 'ABCD', me, transport: createMemoryHub().transport(), store: createMemoryHostRoom() }
  const host = RoomSession.host({ ...options, settings })
  const guest = RoomSession.guest({ ...options, me: ben })
  await settle()
  return { host, guest, options }
}

afterEach(() => { vi.useRealTimers() })

it('begrenzt lokale und empfangene Reaktionen und räumt auf', async () => {
  const { host, guest, options } = await setup()
  host.react('👏')
  vi.advanceTimersByTime(599)
  host.react('🔥')
  await settle()
  expect(guest.bubbles).toHaveLength(1)
  vi.advanceTimersByTime(1)
  host.react('🔥')
  expect(host.bubbles).toHaveLength(2)
  const raw = options.transport.join('ABCD', ben, { onStatus() {}, onMessage() {}, onPresence() {} })
  for (const data of [{ reaction: 'x' }, { playerId: '?' }, { reaction: {} }, { playerId: null }]) {
    raw.send({ type: 'reaction', playerId: 'b', reaction: '😂', ...data } as RoomMessage)
  }
  await settle()
  expect(host.bubbles).toHaveLength(2)
  const send = () => raw.send({ type: 'reaction', playerId: 'b', reaction: '😂' })
  for (let i = 0; i < 9; i++) send()
  await settle()
  expect(host.bubbles).toHaveLength(6)
  expect(host.bubbles.filter(b => b.name === 'Ben')).toHaveLength(5)
  vi.advanceTimersByTime(2500)
  send()
  await settle()
  expect(host.bubbles).toHaveLength(0)
  vi.advanceTimersByTime(500)
  send()
  await settle()
  expect(host.bubbles).toHaveLength(1)
  host.leave()
  guest.leave()
  raw.leave()
  expect(vi.getTimerCount()).toBe(0)
})

it.each([0, 29000, 31000])('setzt Version, Anwesenheit und Uhr nach %i ms fort', async delay => {
  const { host, guest, options } = await setup()
  host.start([question])
  host.answer(0, 80, undefined, true)
  await settle()
  const version = guest.state!.version
  host.disconnect()
  await settle()
  expect(guest.hostPresent).toBe(false)
  await vi.advanceTimersByTimeAsync(delay)
  const resumed = RoomSession.resume(options)
  await settle()
  expect(resumed.isHost).toBe(delay === 0)
  expect(resumed.state?.phase).toBe(delay > 30500 ? 'reveal' : 'question')
  expect(guest.hostPresent).toBe(true)
  expect(guest.state!.version).toBeGreaterThan(version)
  expect(resumed.state?.players[0].jokerUsed).toBe(true)
  if (!delay) {
    guest.leave()
    await settle()
    vi.advanceTimersByTime(3999)
    expect(resumed.state?.phase).toBe('question')
    vi.advanceTimersByTime(1)
  } else await vi.advanceTimersByTimeAsync(1500)
  expect(resumed.state?.phase).toBe('reveal')
  resumed.leave()
  guest.leave()
  expect(RoomSession.resume(options).isHost).toBe(false)
})

it('ignoriert fremde, alte und beschädigte Spielstände', async () => {
  const { options, host } = await setup()
  expect(RoomSession.resume({ ...options, store: createMemoryHostRoom() }).isHost).toBe(false)
  expect(RoomSession.resume({ ...options, me: ben }).isHost).toBe(false)
  expect(RoomSession.resume({ ...options, code: 'TEST' }).isHost).toBe(false)
  for (const raw of ['{', JSON.stringify({ code: 'ABCD', playerId: 'a', savedAt: Date.now(), state: { ...host.state, players: [null] } })]) {
    const store = createHostRoom({ getItem: () => raw, setItem() {}, removeItem() {} })
    expect(RoomSession.resume({ ...options, store }).isHost).toBe(false)
  }
  host.disconnect()
  vi.advanceTimersByTime(7200001)
  expect(RoomSession.resume(options).isHost).toBe(false)
})

it('verwendet nach der Schonfrist die letzte Anwesenheitsliste', async () => {
  const { host, guest, options } = await setup()
  host.start([question])
  host.answer(0, 30)
  host.disconnect()
  guest.leave()
  const resumed = RoomSession.resume(options)
  await settle()
  vi.advanceTimersByTime(3500)
  const returned = RoomSession.guest({ ...options, me: ben })
  await settle()
  vi.advanceTimersByTime(500)
  expect(resumed.state?.phase).toBe('question')
  returned.leave()
  await settle()
  expect(resumed.state?.phase).toBe('reveal')
  resumed.leave()
  expect(vi.getTimerCount()).toBe(0)
})

it('bleibt bei gesperrtem Speicher spielbar', () => {
  const blocked = () => { throw Error('gesperrt') }
  const store = createHostRoom({ getItem: blocked, setItem: blocked, removeItem: blocked })
  const options = { code: 'ABCD', me, transport: createMemoryHub().transport(), store }
  const host = RoomSession.host({ ...options, settings })
  host.leave()
  const guest = RoomSession.resume(options)
  expect(guest.isHost).toBe(false)
  guest.leave()
})

it('unterbricht den Lauf nur bei einem verpassten eigenen Zug', async () => {
  const { host, guest } = await setup()
  host.updateSettings({ ...settings, mode: 'turns' })
  host.start([question, question, question, question])
  host.answer(0, 100)
  host.next()
  host.reveal()
  expect(host.state?.players[0].perfectRun).toBe(1)
  host.next()
  vi.advanceTimersByTime(30500)
  expect(host.state?.players[0].perfectRun).toBe(0)
  host.leave()
  guest.leave()
})

it('holt die Antwort nach dem Neuladen des Hosts genau einmal nach', async () => {
  const { host, guest, options } = await setup()
  host.start([question])
  await settle()
  host.disconnect()
  guest.answer(0, 70, { kind: 'place', lat: 46, lon: 8 }, true)
  await settle()
  const resumed = RoomSession.resume(options)
  await vi.advanceTimersByTimeAsync(6000)
  expect(resumed.state?.players[1]).toMatchObject({ score: 140, lastAnswer: { lat: 46 }, lastJoker: true })
  resumed.leave()
  guest.leave()
  expect(vi.getTimerCount()).toBe(0)
})

it('behält den Zug bei kurzer Trennung und wartet genau fünf Sekunden', async () => {
  const { host, guest, options } = await setup()
  host.updateSettings({ ...settings, mode: 'turns' })
  host.start([question, question])
  host.reveal()
  host.next()
  const before = host.state
  guest.disconnect()
  await vi.advanceTimersByTimeAsync(4999)
  const back = RoomSession.guest({ ...options, me: ben })
  await settle()
  expect(host.state).toBe(before)
  back.disconnect()
  await vi.advanceTimersByTimeAsync(4999)
  expect(host.state).toBe(before)
  vi.advanceTimersByTime(1)
  expect(host.state?.phase).toBe('reveal')
  host.leave()
})

it('erkennt einen zweiten Gasttab mit Host-ID nicht als Host', async () => {
  const { host, guest, options } = await setup()
  const tab = RoomSession.guest(options)
  await settle()
  expect(guest.hostPresent).toBe(true)
  host.disconnect()
  await settle()
  expect(guest.hostPresent).toBe(false)
  guest.leave()
  tab.leave()
})

function wire() {
  let handlers!: RoomHandlers
  const send = vi.fn()
  const transport: RoomTransport = { online: true, join(_, __, h) {
    handlers = h
    return { setHost() {}, send, leave() {} }
  } }
  return { transport, send, get events() { return handlers } }
}

it('lädt einen Spielstand ohne automatisches Weitergehen aus der Vorversion', async () => {
  const { host, options } = await setup()
  host.start([question])
  host.reveal()
  const saved = structuredClone(host.state!)
  delete saved.nextAt
  delete saved.settings.autoNext
  host.disconnect()
  options.store.save(saved, Date.now())
  const resumed = RoomSession.resume(options)
  vi.advanceTimersByTime(15000)
  expect(resumed.state?.phase).toBe('reveal')
  resumed.leave()
})

it('sendet den letzten Zwischenstand nach 250 ms', () => {
  vi.useFakeTimers()
  const w = wire()
  const host = RoomSession.host({ transport: w.transport, me, settings, code: 'ABCD' })
  host.start([question])
  w.send.mockClear()
  for (const label of ['A', 'B', 'C']) host.sendDraft(0, { kind: 'order', order: [label] })
  vi.advanceTimersByTime(249)
  expect(w.send).toHaveBeenCalledTimes(1)
  vi.advanceTimersByTime(1)
  expect(w.send).toHaveBeenCalledTimes(2)
  expect(w.send.mock.lastCall?.[0].detail.order).toEqual(['C'])
  host.leave()
})

it('wiederholt nur nach zwei Sekunden oder Wiederverbindung bis zur Bestätigung mit null Punkten', async () => {
  const { host, options } = await setup()
  host.start([question])
  const w = wire()
  const guest = RoomSession.guest({ ...options, transport: w.transport, me: ben })
  const message = { type: 'state' as const, state: host.state! }
  w.events.onMessage(message)
  guest.answer(0, 0)
  w.events.onMessage(message)
  w.events.onPresence([])
  vi.advanceTimersByTime(1999)
  expect(w.send).toHaveBeenCalledTimes(1)
  vi.advanceTimersByTime(1)
  expect(w.send).toHaveBeenCalledTimes(2)
  w.events.onStatus(false)
  w.events.onStatus(true)
  expect(w.send).toHaveBeenCalledTimes(3)
  const event = w.send.mock.calls[0][0]
  expect(event.roundId).toBe(host.state?.roundId)
  const peer = options.transport.join(options.code, ben, { onPresence() {}, onStatus() {}, onMessage() {} })
  peer.send(event)
  await settle()
  w.events.onMessage({ type: 'state', state: host.state! })
  vi.advanceTimersByTime(4000)
  expect(w.send).toHaveBeenCalledTimes(3)
  guest.leave()
  peer.leave()
  host.leave()
})

it('beginnt die Schonfrist erst mit der ersten Anwesenheit und schützt den Host', async () => {
  const { host, options } = await setup()
  host.disconnect()
  const w = wire()
  const resumed = RoomSession.resume({ ...options, transport: w.transport })
  vi.advanceTimersByTime(12000)
  w.events.onPresence([me])
  w.events.onMessage({ type: 'leave', playerId: me.id })
  w.events.onMessage({ type: 'leave', playerId: ben.id })
  vi.advanceTimersByTime(3999)
  expect(resumed.state?.players.every(p => p.connected)).toBe(true)
  vi.advanceTimersByTime(1)
  expect(resumed.state?.players.map(p => p.connected)).toEqual([true, false])
  resumed.leave()
})

it('ignoriert defekte Zustände und fremde Hosts und begrenzt Namen und Farben', async () => {
  const { host, options } = await setup()
  const w = wire()
  const guest = RoomSession.guest({ ...options, transport: w.transport, me: ben })
  const deliver = (state: unknown) => w.events.onMessage({ type: 'state', state } as RoomMessage)
  const state = host.state!
  deliver(state)
  const before = guest.state
  for (const change of [{ players: [null] }, { questions: [null] }, { settings: null }, { hostId: 'b' },
    { index: -1 }, { phase: 'x' }, { turnPlayerId: '?' }, { deadline: Infinity },
    { players: [{ ...state.players[0], lastAnswer: { kind: 'place', lat: 91, lon: 0 } }] },
    { players: [{ ...state.players[0], lastAnswer: { kind: 'place', lat: 0, lon: -181 } }] }]) {
    expect(() => deliver({ ...state, version: 99, ...change })).not.toThrow()
    expect(guest.state).toBe(before)
  }
  deliver({ ...state, version: 100, players: [{ ...state.players[0], name: 'x'.repeat(99), color: 'var(--bad)' }] })
  expect(guest.state?.players[0]).toMatchObject({ name: 'x'.repeat(20), color: 'gold' })
  host.leave()
  guest.leave()
})

it('wartet nach Wiederverbindung und verwirft einen überholten Austritt', () => {
  vi.useFakeTimers()
  const w = wire()
  const host = RoomSession.host({ transport: w.transport, me, settings, code: 'ABCD' })
  w.events.onPresence([me, ben])
  w.events.onPresence([me])
  w.events.onStatus(false)
  vi.advanceTimersByTime(6000)
  w.events.onStatus(true)
  w.events.onPresence([me])
  w.events.onMessage({ type: 'leave', playerId: ben.id })
  expect(host.state?.players[1].connected).toBe(true)
  w.events.onPresence([me, ben])
  vi.advanceTimersByTime(6000)
  expect(host.state?.players[1].connected).toBe(true)
  host.leave()
  expect(vi.getTimerCount()).toBe(0)
})

it('bestätigt doppelte Tipps nur einmal und verwendet die Uhr des Hosts', async () => {
  const { host, guest } = await setup()
  host.updateSettings({ ...settings, mode: 'turns' })
  host.start([question, question])
  await settle()
  guest.bet(true)
  guest.bet(true)
  await settle()
  host.answer(0, 50)
  host.next()
  vi.advanceTimersByTime(15000)
  host.bet(false)
  host.reveal()
  expect(host.state?.players.map(p => p.score)).toEqual([50, 25])
  host.next()
  host.lobby()
  await settle()
  expect(guest.state?.phase).toBe('lobby')
  guest.leave()
  host.leave()
})
