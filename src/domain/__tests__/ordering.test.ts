import { describe, expect, it } from 'vitest'
import type { OrderQuestion } from '../../content/types'
import { createRng } from '../random'
import { createOrder, moveItem, scoreOrder, solution } from '../ordering'

const question: OrderQuestion = {
  id: 'o-test',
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

  it('bewertet die nötigen Verschiebungen', () => {
    const sorted = solution(question)
    expect(scoreOrder(sorted)).toEqual({ correct: 5, points: 100, results: [true, true, true, true, true] })
    const swapped = moveItem(sorted, 0, 1)
    expect(scoreOrder(swapped).correct).toBe(4)
    expect(scoreOrder(swapped).points).toBe(60)
  })
})

it('bewertet alle 120 Reihenfolgen und bevorzugt exakte Plätze', () => {
  const items = solution(question)
  const permutations = (xs: number[]): number[][] => xs.length
    ? xs.flatMap(x => permutations(xs.filter(y => y !== x)).map(rest => [x, ...rest])) : [[]]
  const orders = permutations([0, 1, 2, 3, 4])
  expect(orders).toHaveLength(120)
  for (const order of orders) {
    const result = scoreOrder(order.map(i => items[i]))
    expect([0, 20, 60, 100]).toContain(result.points)
    const kept = order.filter((_, i) => result.results[i])
    expect(kept).toEqual([...kept].sort())
  }
  expect(scoreOrder([...items.slice(1), items[0]])).toMatchObject({ points: 60, results: [true, true, true, true, false] })
  expect(scoreOrder([...items].reverse()).results).toEqual([false, false, true, false, false])
})
