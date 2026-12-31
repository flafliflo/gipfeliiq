import { expect, it, vi } from 'vitest'
import { createRoom, teamNames } from '../../domain/room'
import { wonRoom } from '../room'
import { effectsFor } from '../events'
import { createAudioPlayer } from '../audio'
import { createEffectStore } from '../settings'

it('unterscheidet Punkte und priorisiert gleichzeitige Ereignisse', () => {
  expect([100, 99, 50, 49, 0].map((points) => effectsFor({ points }).sound))
    .toEqual(['perfect', 'good', 'good', 'soft', 'soft'])
  expect(effectsFor({ points: 0, lifeLost: true }).sound).toBe('life')
  expect(effectsFor({ reaction: true, seconds: 2 }).sound).toBe('reaction')
  expect(effectsFor({ finished: true, badges: 1 }).sound).toBe('award')
  expect(effectsFor({ finished: true }).sound).toBe('finish')
})

it.each([{ record: true }, { badges: 1 }, { stations: 1 }, { perfect: true }, { won: true }])(
  'feiert %o erst im Ziel', (event) => {
    expect(effectsFor(event).confetti).toBe(false)
    expect(effectsFor({ ...event, finished: true }).confetti).toBe(true)
  },
)

it('feiert keine Niederlage', () => {
  expect(effectsFor({ finished: true, won: false }).confetti).toBe(false)
})

it('prüft gespeicherte Werte und behält Änderungen bei gesperrtem Speicher', () => {
  const store = createEffectStore({
    getItem: () => '{"sound":"false","confetti":false}',
    setItem: () => { throw Error() },
  })
  expect(store.read()).toEqual({ sound: true, confetti: true })
  store.write({ sound: false, confetti: true })
  expect(store.read().sound).toBe(false)
})

it('öffnet Audio erst bei einer Geste und verträgt gesperrte Kontexte', () => {
  const open = vi.fn(() => { throw Error() })
  const player = createAudioPlayer(open)
  player.play('tick')
  expect(open).not.toHaveBeenCalled()
  player.unlock()
  expect(open).toHaveBeenCalledOnce()
  player.play('tick')
  createAudioPlayer().unlock()
})

it('wertet Platz eins und das Team der Runde nur bei mehreren Teilnehmenden', () => {
  const host = { id: 'a', name: 'Anna', color: 'lime' }
  const state = createRoom('ABCD', host, { seconds: 30, count: 5, categoryIds: [] })
  const first = { ...state.players[0], answered: true, score: 90, roundTeam: teamNames[0] }
  state.players = [first]
  expect(wonRoom(state, 'a')).toBe(false)
  state.players.push({ ...first, id: 'b', score: 80, roundTeam: teamNames[1] })
  expect(wonRoom(state, 'a')).toBe(true)
  expect(wonRoom(state, 'b')).toBe(false)
  state.settings.teams = true
  state.players.push({ ...first, id: 'c', score: 78, team: teamNames[1] })
  expect(wonRoom(state, 'c')).toBe(true)
  expect(wonRoom(state, 'b')).toBe(false)
})

it('verwendet einen einzigen Kontext und wartet bei gesperrtem Ton nicht', () => {
  const resume = vi.fn(() => Promise.reject(Error()))
  const open = vi.fn(() => ({ state: 'suspended', resume } as unknown as AudioContext))
  const player = createAudioPlayer(open)
  player.unlock()
  player.play('finish')
  player.unlock()
  expect(open).toHaveBeenCalledOnce()
  expect(resume).toHaveBeenCalled()
})
