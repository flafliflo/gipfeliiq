import { expect, it } from 'vitest'
import { categories } from '../../content/categories'
import { pickDailyTour, swissDay, streak, updateMistakes, pickQuestionDeck, shareText } from '../solo'
import { createSoloStore } from '../../storage/solo'

it('zieht reproduzierbare Touren und vollständige Stapel', () => {
  const day = '2026-12-31'
  const refs = pickDailyTour(categories, day)
  expect(refs).toHaveLength(10)
  expect(pickDailyTour(categories, day)).toEqual(refs)
  expect(pickDailyTour([...categories].reverse(), day)).toEqual(refs)
  expect(pickDailyTour(categories, '2027-01-01')).not.toEqual(refs)
  const all = pickQuestionDeck(categories, () => 0.4)
  expect(new Set(all.map((r) => JSON.stringify(r))).size).toBe(categories.reduce((n, c) => n + c.match.length + c.order.length + c.place.length, 0))
})

it('kennt Schweizer Mitternacht und Sommerzeit', () => {
  expect(swissDay(Date.parse('2026-12-31T23:30Z'))).toBe('2027-01-01')
  expect(swissDay(Date.parse('2026-03-28T22:30Z'))).toBe('2026-03-28')
  expect(swissDay(Date.parse('2026-03-29T22:30Z'))).toBe('2026-03-30')
  expect(swissDay(Date.parse('2026-10-25T22:30Z'))).toBe('2026-10-25')
})

it('zählt abgeschlossene Tage bis heute oder gestern', () => {
  const full = Array(10).fill(100)
  const days = { '2026-12-31': full, '2027-01-01': full, '2027-01-02': [50] }
  expect(streak({}, '2027-01-01')).toBe(0)
  expect(streak(days, '2027-01-01')).toBe(2)
  expect(streak(days, '2027-01-02')).toBe(2)
  expect(streak(days, '2027-01-03')).toBe(0)
  expect(streak({ '2026-03-29': full }, '2026-03-30')).toBe(1)
})

it('verschiebt Fehler, entfernt gelöste und begrenzt auf 200', () => {
  const refs = pickQuestionDeck(categories, () => 0.2).filter(r => r.kind !== 'place').slice(0, 201)
  const queue = refs.reduce((q, r) => updateMistakes(q, r, 99), [] as typeof refs)
  expect(queue).toEqual(refs.slice(1))
  expect(updateMistakes(queue, refs[1], 50)).toEqual([...refs.slice(2), refs[1]])
  expect(updateMistakes(queue, refs[1], 100)).toEqual(refs.slice(2))
})

it('übersteht gesperrten und beschädigten Speicher', () => {
  for (const raw of ['{', '[null, {}]', '{ "2026-01-01":[101] }', null]) {
    const fail = () => {
      throw Error()
    }
    const store = createSoloStore({ getItem: raw ? () => raw : fail, setItem: fail } as unknown as Storage, categories)
    expect(store.days()).toEqual({})
    expect(store.errors()).toEqual([])
    store.answer(pickDailyTour(categories, '2026-01-01')[0], 20, '2026-01-01', 0)
    expect(store.errors()).toHaveLength(1)
  }
})

it('teilt nur Punkte, Farben und Adresse', () => {
  expect(shareText('2026-12-28', [100, 99, 50, 49, 0, 0, 0, 0, 0, 0], 'https://example.org/?x=1')).toBe(
    'gipfeliIQ Tagestour, 28.12.2026: 298 von 1000 Punkten\n🟩🟨🟨⬜⬜⬜⬜⬜⬜⬜\nhttps://example.org/')
})

it('löst Karten ab 90 und andere Fragen erst mit 100 Punkten', () => {
  const ref = { kind: 'place' as const, id: 'a', categoryId: 'b' }
  expect(updateMistakes([ref], ref, 89)).toEqual([ref])
  expect(updateMistakes([ref], ref, 90)).toEqual([])
  expect(updateMistakes([], { ...ref, kind: 'match' }, 99)).toHaveLength(1)
})
