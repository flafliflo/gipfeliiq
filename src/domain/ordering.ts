import type { OrderQuestion } from '../content/types'
import { shuffle, type Rng } from './random'

export type OrderItem = OrderQuestion['items'][number]

/** Richtige Reihenfolge: aufsteigend nach Wert (früher/tiefer/kleiner zuerst). */
export function solution(question: OrderQuestion): OrderItem[] {
  return [...question.items].sort((a, b) => a.value - b.value)
}

/** Mischt so lange, bis nicht alles schon stimmt (höchstens ein paar Versuche). */
export function createOrder(question: OrderQuestion, rng: Rng): OrderItem[] {
  let items = shuffle(question.items, rng)
  for (let i = 0; i < 10 && scoreOrder(items).correct === items.length; i++) {
    items = shuffle(question.items, rng)
  }
  if (scoreOrder(items).correct === items.length) items = [...items].reverse()
  return items
}

/** Verschiebt den Eintrag an index um delta (-1 = nach oben, +1 = nach unten). */
export function moveItem<T>(items: readonly T[], index: number, delta: number): T[] {
  const target = index + delta
  if (target < 0 || target >= items.length) return [...items]
  const result = [...items]
  ;[result[index], result[target]] = [result[target], result[index]]
  return result
}

export function scoreOrder(items: readonly OrderItem[]) {
  const sorted = [...items].sort((a, b) => a.value - b.value)
  // Bei fünf Einträgen gibt es nur 32 Teilfolgen.
  let best: number[] = []
  let exact = 0
  for (let mask = 1; mask < 2 ** items.length; mask++) {
    const kept = items.map((_, i) => i).filter(i => mask & (1 << i))
    if (kept.length < best.length || kept.some((i, j) => j > 0 && items[kept[j - 1]].value >= items[i].value)) continue
    const fixed = kept.filter(i => items[i] === sorted[i]).length
    if (kept.length > best.length || fixed > exact) {
      best = kept
      exact = fixed
    }
  }
  const correct = best.length
  const moves = items.length - correct
  return { correct, points: Math.max(0, 100 - 40 * moves), results: items.map((_, i) => best.includes(i)) }
}
