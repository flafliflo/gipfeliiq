import type { Category } from '../content/types'
import { pickQuestions } from './pick'
import { createRng, seedFrom, type Rng } from './random'
import type { QuestionRef } from './room'

export const ROUND_SIZE = 10
export const BLITZ_MS = 90_000
export type Days = Record<string, number[]>
export type Mode = 'daily' | 'survival' | 'blitz' | 'practice'
export const SOLO_TITLES = { daily: 'Tagestour', survival: 'Gipfelsturm', blitz: 'Blitz', practice: 'Fehler üben' }

const zurich = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Zurich' })
export function swissDay(timestamp: number) {
  return zurich.format(timestamp)
}

// Nur das Kalenderdatum verschieben, unabhängig von der Länge des Schweizer Tages.
function previous(day: string) {
  return new Date(Date.parse(day) - 86400000).toISOString().slice(0, 10)
}

export function streak(days: Days, today: string) {
  let day = days[today]?.length === ROUND_SIZE ? today : previous(today)
  let count = 0
  while (days[day]?.length === ROUND_SIZE) {
    count++
    day = previous(day)
  }
  return count
}

export function pickQuestionDeck(categories: Category[], rng: Rng, count = Infinity) {
  return pickQuestions(categories, categories.map((c) => c.id), count, rng)
}

export function pickDailyTour(categories: Category[], day: string) {
  // Die Anzeigereihenfolge hängt von der Sprache des Browsers ab.
  const ordered = [...categories].sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  return pickQuestionDeck(ordered, createRng(seedFrom('tagestour:' + day)), ROUND_SIZE)
}

export function isSolved(ref: QuestionRef, points: number) {
  return points >= (ref.kind === 'place' ? 90 : 100)
}

export function updateMistakes(queue: QuestionRef[], ref: QuestionRef, points: number, limit = 200) {
  const rest = queue.filter((r) => r.categoryId !== ref.categoryId || r.id !== ref.id || r.kind !== ref.kind)
  return isSolved(ref, points) ? rest : [...rest, ref].slice(-limit)
}

export function sumPoints(scores: number[]) {
  return scores.reduce((a, b) => a + b, 0)
}

export function shareText(day: string, scores: number[], href: string) {
  const date = day.split('-').reverse().join('.')
  const squares = scores.map((n) => n === 100 ? '🟩' : n >= 50 ? '🟨' : '⬜').join('')
  const url = new URL(href)
  url.search = ''
  url.hash = ''
  return `gipfeliIQ Tagestour, ${date}: ${sumPoints(scores)} von 1000 Punkten\n${squares}\n${url.href}`
}
