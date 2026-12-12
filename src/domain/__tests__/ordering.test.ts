import { describe, expect, it } from 'vitest'
import type { OrderQuestion } from '../../content/types'
import { createRng } from '../random'
import { createOrder, moveItem, scoreOrder, solution } from '../ordering'

const question: OrderQuestion = {
  id: 'o-test',
  category: 'Berge',
  prompt: 'Sortiere nach Höhe.',
  lowLabel: 'tiefer',
  highLabel: 'höher',
  unit: 'm ü. M.',
  items: [
    { label: 'Rigi', value: 1798 },
    { label: 'Pilatus', value: 2128 },
    { label: 'Säntis', value: 2502 },
    { label: 'Eiger', value: 3967 },
    { label: 'Matterhorn', value: 4478 },
  ],
}

describe('ordering', () => {
  it('mischt die Einträge so, dass sie nicht schon richtig sortiert sind', () => {
    for (let seed = 0; seed < 50; seed++) {
      const items = createOrder(question, createRng(seed))
      expect(items).toHaveLength(5)
      expect(scoreOrder(items).correct).toBeLessThan(5)
    }
  })

  it('verschiebt einen Eintrag nach oben und unten', () => {
    const items = solution(question)
    expect(moveItem(items, 1, -1).map((i) => i.label).slice(0, 2)).toEqual(['Pilatus', 'Rigi'])
    expect(moveItem(items, 0, 1).map((i) => i.label).slice(0, 2)).toEqual(['Pilatus', 'Rigi'])
  })

  it('ignoriert Verschiebungen über den Rand hinaus', () => {
    const items = solution(question)
    expect(moveItem(items, 0, -1)).toEqual(items)
    expect(moveItem(items, 4, 1)).toEqual(items)
  })

  it('zählt Einträge an der richtigen Stelle, 20 Punkte pro Eintrag', () => {
    const sorted = solution(question)
    expect(scoreOrder(sorted)).toEqual({ correct: 5, points: 100, results: [true, true, true, true, true] })
    const swapped = moveItem(sorted, 0, 1)
    expect(scoreOrder(swapped).correct).toBe(3)
    expect(scoreOrder(swapped).points).toBe(60)
  })
})
