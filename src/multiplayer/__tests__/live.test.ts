import { afterEach, expect, it, vi } from 'vitest'
import { createMemoryHostRoom, createHostRoom } from '../../storage/host-room'
import { createMemoryHub } from '../memory-transport'
import { RoomSession } from '../session'
import type { RoomMessage } from '../transport'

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
  const raw = options.transport.join('ABCD', ben, { onMessage() {}, onPresence() {} })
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
  vi.advanceTimersByTime(delay)
  const resumed = RoomSession.resume(options)
  expect(resumed.state?.phase).toBe(delay > 30000 ? 'reveal' : 'question')
  await settle()
  expect(guest.hostPresent).toBe(true)
  expect(guest.state!.version).toBeGreaterThan(version)
  expect(resumed.state?.players[0].jokerUsed).toBe(true)
  if (!delay) {
    guest.leave()
    await settle()
    vi.advanceTimersByTime(3999)
    expect(resumed.state?.phase).toBe('question')
    vi.advanceTimersByTime(1)
  } else vi.advanceTimersByTime(1000)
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
  host.start([question, question, question])
  host.answer(0, 100)
  host.next()
  host.reveal()
  expect(host.state?.players[0].perfectRun).toBe(1)
  host.next()
  vi.advanceTimersByTime(30000)
  expect(host.state?.players[0].perfectRun).toBe(0)
  host.leave()
  guest.leave()
})
