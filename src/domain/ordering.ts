import type { OrderQuestion } from '../content/types'
import { shuffle, type Rng } from './random'

export const POINTS_PER_ITEM = 20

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
  const results = items.map((item, i) => item.value === sorted[i].value)
  const correct = results.filter(Boolean).length
  return { correct, points: correct * POINTS_PER_ITEM, results }
}
