import { expect, it } from 'vitest'
import { awards } from '../awards'
import type { RoomPlayer } from '../room'
import { emptyStats, type PlayerStats } from '../stats'

function player(name: string, stats: Partial<PlayerStats> = {}): RoomPlayer {
  return { id: name, name, connected: true, color: 'gold', score: 0, lastPoints: null, lastAnswer: null,
    stats: { ...emptyStats, ...stats } }
}

it('braucht zwei Teilnehmende und positive Werte', () => {
  const a = player('A', { missed: 1 })
  expect(awards([])).toEqual([])
  expect(awards([a, { ...player('B'), stats: undefined }])).toEqual([])
  const b = { ...player('B', { fastest: 1 }), connected: false }
  expect(awards([{ ...b, answered: true }])).toEqual([])
  expect(awards([a, b])).toEqual([])
  expect(awards([a, { ...b, answered: true }])[0].text).toBe('War 1-mal zuerst richtig')
})

it('verteilt Gleichstände vorausschauend und bevorzugt Gäste ausserhalb des Podests', () => {
  const group = [player('A', { fastest: 2 }), player('B'), player('C'), player('D', { fastest: 2, closest: 1 })]
  expect(awards(group, 1)[0].player.name).toBe('D')
  expect(awards(group).map(a => a.player.name)).toEqual(['A', 'D'])
  expect(awards(group.reverse())).toEqual(awards([...group].reverse()))
})

it('wählt die höchsten Einsätze und bildet Einzahl und Mehrzahl', () => {
  const group = [{ ...player('A', { picked: 2, fellFor: 1 }), stake: 120, stakeWon: true },
    { ...player('B'), stake: 1, stakeWon: false }, { ...player('C'), stake: 80, stakeWon: true }]
  expect(awards(group).map(a => a.text)).toEqual(expect.arrayContaining([
    'Hat im Finale 120 Punkte gewonnen', 'Hat im Finale 1 Punkt verspielt',
    'Bekam bei «Wer von uns?» 2 Stimmen', 'Ist auf 1 Bluff hereingefallen',
  ]))
})

it('macht eine einzelne Stimme noch nicht zum Gesprächsthema', () => {
  expect(awards([player('A', { picked: 1, fastest: 1 }), player('B', { picked: 1 })]).map(a => a.id)).toEqual(['fastest'])
})

it('reserviert mindestens die Hälfte für positive Auszeichnungen', () => {
  const group = [player('A', { picked: 2, closest: 1 }), player('B', { missed: 2 }),
    player('C', { fellFor: 2 }), { ...player('D'), stake: 50, stakeWon: false }]
  const result = awards(group)
  expect(result).toHaveLength(4)
  expect(result.map(a => a.id)).toEqual(expect.arrayContaining(['picked', 'closest']))
  expect(new Set(result.map(a => a.player.id)).size).toBe(3)
})
