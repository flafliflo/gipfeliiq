import { expect, it } from 'vitest'
import { STATIONS, advanceProfile, altitude, emptyProfile, metresClimbed, type ProfileEvent } from '../profile'

const day = '2026-12-28'
const answer = { day, points: 9 }

it('rundet erst nach dem Zusammenzählen aller Runden und zählt über den Gipfel hinaus', () => {
  const first = advanceProfile(emptyProfile(), { ...answer, finished: true })
  const second = advanceProfile(first.profile, { ...answer, finished: true })
  expect(first.metres).toBe(0)
  expect(second.metres).toBe(1)
  expect(altitude(second.profile.points)).toBe(194)
  expect(metresClimbed(50009)).toBe(5000)
  expect(altitude(50009)).toBe(4634)
})

it.each(STATIONS.slice(1))('erreicht $name auf den Punkt genau', (station) => {
  const points = (station.height - 193) * 10
  const before = advanceProfile({ ...emptyProfile(), points: points - 10 }, answer)
  expect(before.stations).toEqual([])
  const reached = advanceProfile(before.profile, { day, points: 1 })
  expect(reached.stations).toEqual([station])
  expect(advanceProfile(reached.profile, answer).stations).toEqual([])
})

const thresholds: [string, keyof ProfileEvent, number][] = [
  ['run', 'perfectRun', 5],
  ['steady', 'dailyStreak', 3],
  ['week', 'dailyStreak', 7],
  ['month', 'dailyStreak', 30],
  ['climber', 'survivalSolved', 10],
  ['expert', 'survivalSolved', 25],
  ['fast', 'blitzPoints', 500],
  ['thunder', 'blitzPoints', 800],
]

it.each(thresholds)('vergibt %s erst ab der Grenze', (id, field, limit) => {
  const before = advanceProfile(emptyProfile(), { ...answer, [field]: limit - 1 })
  expect(before.profile.badges).not.toHaveProperty(id)
  const result = advanceProfile(before.profile, { ...answer, [field]: limit })
  expect(result.badges).toContain(id)
})

it('vergibt mehrere Abzeichen einmalig und behält das Datum', () => {
  const event = { ...answer, finished: true, roundSize: 10, roundPoints: 1000 }
  expect(advanceProfile(emptyProfile(), answer).badges).toEqual([])
  expect(advanceProfile(emptyProfile(), { ...event, roundPoints: 999 }).badges).toEqual(['first'])
  expect(advanceProfile(emptyProfile(), { ...event, roundSize: 11 }).badges).toEqual(['first'])
  const result = advanceProfile(emptyProfile(), event)
  expect(result.badges).toEqual(['first', 'perfect'])
  const again = advanceProfile(result.profile, { ...event, day: '2026-12-29' })
  expect(again.badges).toEqual([])
  expect(again.profile.badges.first).toBe(day)
})

it('zählt nur verschiedene Trainingskategorien', () => {
  let profile = emptyProfile()
  for (let index = 1; index <= 30; index++) {
    const event = { ...answer, categoryId: String(index) }
    const result = advanceProfile(profile, event)
    expect(result.badges).toEqual(index === 10 ? ['curious'] : index === 30 ? ['allrounder'] : [])
    profile = advanceProfile(result.profile, event).profile
    expect(profile.categories).toHaveLength(index)
  }
})

it('zählt zehn aufgeholte Fragen und den letzten Meter', () => {
  const before = advanceProfile({ ...emptyProfile(), cleared: 8, points: 44400 }, { ...answer, cleared: true })
  expect(before.badges).toEqual([])
  expect(advanceProfile(before.profile, { day, points: 1, cleared: true }).badges).toEqual(['caughtUp', 'summit'])
})
