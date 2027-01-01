import { act, fireEvent, render, renderHook } from '@testing-library/react'
import { expect, it } from 'vitest'
import { createRng } from '../../domain/random'
import { createMemoryHub } from '../../multiplayer/memory-transport'
import { RoomSession } from '../../multiplayer/session'
import { createMemoryProfile } from '../../storage/profile'
import { createSoloStore } from '../../storage/solo'
import { RoomScreen } from '../RoomScreen'
import { useRoomProgress } from '../useRoomProgress'
import { categoriesFixture, mapsFixture, matchFixture } from './fixtures'

const ref = { categoryId: 'kantone', kind: 'match' as const, id: matchFixture.id }
const me = { id: 'a', name: 'Anna', color: 'gold' }
const settings = { count: 1, categoryIds: ['kantone'], seconds: 30, speedBonus: true, jokers: true }

it('zählt nur Grundpunkte, merkt Fehler und behält Gewinne beim Neuladen', async () => {
  sessionStorage.clear()
  const transport = createMemoryHub().transport()
  const host = RoomSession.host({ code: 'ABCD', transport, me, settings })
  const guest = RoomSession.guest({ code: 'ABCD', transport, me: { ...me, id: 'b' } })
  await Promise.resolve()
  const profile = createMemoryProfile()
  const solo = createSoloStore(undefined, categoriesFixture)
  const useProgress = () => useRoomProgress(host.state, me.id, profile, solo)
  host.start([ref])
  const view = renderHook(useProgress)
  act(() => {
    view.result.current.check(80)
    view.result.current.check(80)
    host.answer(0, 80, undefined, true)
  })
  expect(host.state?.players[0].score).toBeGreaterThan(100)
  expect(profile.get().points).toBe(80)
  expect(solo.errors()).toEqual([ref])
  view.unmount()
  const screen = render(<RoomScreen session={host} profile={profile} solo={solo} categories={categoriesFixture}
    maps={mapsFixture} rng={createRng(1)} onLeave={() => {}} />)
  expect(screen.getByText(/Deine Antwort zählt schon/)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Prüfen' })).toBeNull()
  act(() => { host.reveal(); host.next() })
  fireEvent.click(screen.getByRole('button', { name: 'Überspringen' }))
  expect(screen.getByText('+8 Höhenmeter')).toBeInTheDocument()
  expect(screen.getByText('Erste Tour')).toBeInTheDocument()
  expect(profile.get().badges.seilschaft).toBeUndefined()
  screen.unmount()
  host.start(Array.from({ length: 5 }, () => ref))
  const next = renderHook(useProgress)
  expect(next.result.current.gains.metres).toBe(0)
  for (let i = 0; i < 5; i++) {
    act(() => next.result.current.check(100))
    host.answer(i, 100)
    if (!i) {
      await Promise.resolve()
      guest.answer(i, 0)
      await Promise.resolve()
    }
    host.reveal()
    host.next()
    next.rerender()
  }
  next.rerender()
  expect(next.result.current.gains).toMatchObject({ metres: 50, badges: ['run', 'seilschaft'] })
  expect(profile.get().points).toBe(580)
  expect(solo.errors()).toEqual([])
  host.leave()
  guest.leave()
})

it('wartet nach dem Neuladen als Gast und zählt die bestehende Antwort nicht erneut', async () => {
  const transport = createMemoryHub().transport()
  const host = RoomSession.host({ code: 'ABCD', transport, me, settings })
  const options = { code: 'ABCD', transport, me: { ...me, id: 'b', name: 'Ben' } }
  const guest = RoomSession.guest(options)
  await Promise.resolve()
  host.start([ref, ref])
  await Promise.resolve()
  guest.answer(0, 100, undefined, true)
  await Promise.resolve()
  guest.disconnect()
  const returned = RoomSession.guest(options)
  const profile = createMemoryProfile()
  const solo = createSoloStore(undefined, categoriesFixture)
  const screen = render(<RoomScreen session={returned} profile={profile} solo={solo} categories={categoriesFixture}
    maps={mapsFixture} rng={createRng(1)} onLeave={() => {}} />)
  expect(await screen.findByText(/Deine Antwort zählt schon/)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Prüfen' })).toBeNull()
  await act(async () => { host.reveal(); host.next() })
  expect(screen.queryByRole('button', { name: /Joker/ })).toBeNull()
  await act(async () => host.reveal())
  expect(profile.get().points).toBe(0)
  expect(solo.errors()).toEqual([])
  returned.leave()
  host.leave()
})

it('zählt reine Tipps weder als Antwort noch für die Seilschaft', async () => {
  const transport = createMemoryHub().transport()
  const host = RoomSession.host({ code: 'ABCD', transport, me, settings: { ...settings, mode: 'turns' } })
  host.start([ref])
  const guest = RoomSession.guest({ code: 'ABCD', transport, me: { ...me, id: 'b' } })
  await Promise.resolve()
  await Promise.resolve()
  guest.bet(true)
  await Promise.resolve()
  host.answer(0, 100)
  host.next()
  expect(host.state?.players[1].score).toBe(25)
  const profile = createMemoryProfile()
  const solo = createSoloStore(undefined, categoriesFixture)
  const view = renderHook(() => useRoomProgress(host.state, 'b', profile, solo))
  expect(view.result.current.gains).toMatchObject({ metres: 0, badges: [] })
  expect(solo.errors()).toEqual([])
  renderHook(() => useRoomProgress(host.state, me.id, profile))
  expect(profile.get().badges.seilschaft).toBeUndefined()
  guest.leave()
  host.leave()
})

it('zählt die Schätzung nach Hostwechsel und Neuladen nur einmal', () => {
  sessionStorage.clear()
  const host = RoomSession.host({ code: 'ABCD', transport: createMemoryHub().transport(), me, settings: { ...settings, party: true } })
  const profile = createMemoryProfile()
  const solo = createSoloStore(undefined, categoriesFixture)
  host.start([{ ...ref, kind: 'estimate', party: { prompt: 'Wann?', answer: 1990 } }])
  const view = renderHook(() => useRoomProgress(host.state, me.id, profile, solo))
  act(() => view.result.current.check(99))
  expect(profile.get().points).toBe(0)
  host.answer(0, 0, { kind: 'estimate', value: 1990 }, true)
  view.rerender()
  expect(view.result.current.gains.metres).toBe(15)
  view.unmount()
  renderHook(() => useRoomProgress({ ...host.state!, hostId: 'b' }, me.id, profile, solo))
  expect(profile.get().points).toBe(150)
  expect(solo.errors()).toEqual([])
  host.disconnect()
})
