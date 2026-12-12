import type { MatchQuestion } from '../content/types'
import { shuffle, type Rng } from './random'

export const POINTS_PER_PAIR = 25

export interface MatchState {
  /** Alle Antworten inkl. Köder, gemischt (feste Reihenfolge im Vorrat) */
  answers: string[]
  targets: string[]
  /** Ziel → gelegte Antwort oder null */
  placements: Record<string, string | null>
}

export function createMatch(question: MatchQuestion, rng: Rng): MatchState {
  const answers = shuffle([...question.pairs.map((p) => p.answer), question.decoy], rng)
  const targets = shuffle(question.pairs.map((p) => p.target), rng)
  const placements = Object.fromEntries(targets.map((t) => [t, null]))
  return { answers, targets, placements }
}

/** Legt eine Antwort auf ein Ziel. Liegt sie schon woanders, wird sie verschoben;
 *  eine Antwort, die vorher auf dem Ziel lag, geht zurück in den Vorrat. */
export function place(state: MatchState, answer: string, target: string): MatchState {
  const placements = { ...state.placements }
  for (const t of state.targets) {
    if (placements[t] === answer) placements[t] = null
  }
  placements[target] = answer
  return { ...state, placements }
}

export function clearTarget(state: MatchState, target: string): MatchState {
  return { ...state, placements: { ...state.placements, [target]: null } }
}

export function unplacedAnswers(state: MatchState): string[] {
  const placed = new Set(Object.values(state.placements))
  return state.answers.filter((a) => !placed.has(a))
}

export function isComplete(state: MatchState): boolean {
  return state.targets.every((t) => state.placements[t] !== null)
}

export function scoreMatch(question: MatchQuestion, state: MatchState) {
  const results: Record<string, boolean> = {}
  for (const pair of question.pairs) {
    results[pair.target] = state.placements[pair.target] === pair.answer
  }
  const correct = Object.values(results).filter(Boolean).length
  return { correct, points: correct * POINTS_PER_PAIR, results }
}

export function correctAnswer(question: MatchQuestion, target: string): string {
  return question.pairs.find((p) => p.target === target)?.answer ?? ''
}
