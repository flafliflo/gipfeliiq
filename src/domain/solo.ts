import type { Category } from '../content/types'
import { pickQuestions } from './pick'
import { createRng, seedFrom, type Rng } from './random'
import type { QuestionRef } from './room'

export const SIZE = 10
export const BLITZ_MS = 90_000
export type Days = Record<string, number[]>
export type Mode = 'daily' | 'survival' | 'blitz' | 'practice'
export const titles = { daily: 'Tagestour', survival: 'Gipfelsturm', blitz: 'Blitz', practice: 'Fehler üben' }

const zurich = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Zurich' })
export function swissDay(timestamp: number) {
  return zurich.format(timestamp)
}

// Nur das Kalenderdatum verschieben, unabhängig von der Länge des Schweizer Tages.
function previous(day: string) {
  return new Date(Date.parse(day) - 86400000).toISOString().slice(0, 10)
}

export function streak(days: Days, today: string) {
  let day = days[today]?.length === SIZE ? today : previous(today)
  let count = 0
  while (days[day]?.length === SIZE) {
    count++
    day = previous(day)
  }
  return count
}

export function deck(categories: Category[], rng: Rng, count = Infinity) {
  return pickQuestions(categories, categories.map(c => c.id), count, rng)
}

export function tour(categories: Category[], day: string) {
  return deck(categories, createRng(seedFrom('tagestour:' + day)), SIZE)
}

export function updateMistakes(queue: QuestionRef[], ref: QuestionRef, points: number) {
  const rest = queue.filter(r => r.categoryId !== ref.categoryId || r.id !== ref.id || r.kind !== ref.kind)
  return points === 100 ? rest : [...rest, ref].slice(-200)
}

export function sum(scores: number[]) {
  return scores.reduce((a, b) => a + b, 0)
}

export function shareText(day: string, scores: number[], href: string) {
  const date = day.split('-').reverse().join('.')
  const squares = scores.map(n => n === 100 ? '🟩' : n >= 50 ? '🟨' : '⬜').join('')
  const url = new URL(href)
  url.search = ''
  url.hash = ''
  return `gipfeliIQ Tagestour, ${date}: ${sum(scores)} von 1000 Punkten\n${squares}\n${url.href}`
}
