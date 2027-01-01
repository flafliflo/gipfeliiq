// Wählt Fragen aus mehreren Kategorien und löst Referenzen wieder auf.
import type { Category, MatchQuestion, OrderQuestion, PlaceQuestion, QuestionKind } from '../content/types'
import { shuffle, type Rng } from './random'
import type { QuestionRef } from './room'

const KINDS: QuestionKind[] = ['match', 'order', 'place']

/** Zieht bis zu `count` Fragen, reihum aus den gewählten Kategorien (gleichmässig verteilt). */
export function pickQuestions(
  categories: Category[],
  categoryIds: string[],
  count: number,
  rng: Rng,
  onlyKind?: QuestionKind,
  seen: readonly string[] = [],
): QuestionRef[] {
  const ages = new Map(seen.map((id, i) => [id, i + 1]))
  const byAge = (a: QuestionRef, b: QuestionRef) => (ages.get(a.id) ?? 0) - (ages.get(b.id) ?? 0)
  const pools = categories
    .filter((c) => categoryIds.includes(c.id))
    .map((c) =>
      shuffle(
        KINDS.filter((k) => !onlyKind || k === onlyKind).flatMap((kind) =>
          c[kind].map((q): QuestionRef => ({ categoryId: c.id, kind, id: q.id })),
        ),
        rng,
      ).sort(byAge),
    )
    .filter((pool) => pool.length > 0)

  const picked: QuestionRef[] = []
  for (let round = 0; picked.length < count; round++) {
    const available = pools.filter((pool) => round < pool.length)
    if (available.length === 0) break
    for (const pool of shuffle(available, rng)) {
      if (picked.length < count) picked.push(pool[round])
    }
  }
  return shuffle(picked, rng).sort(byAge)
}

export type ResolvedQuestion =
  | { category: Category; kind: 'match'; question: MatchQuestion }
  | { category: Category; kind: 'order'; question: OrderQuestion }
  | { category: Category; kind: 'place'; question: PlaceQuestion }

export function resolveQuestion(categories: Category[], ref: QuestionRef): ResolvedQuestion | null {
  const category = categories.find((c) => c.id === ref.categoryId)
  if (!category || !KINDS.includes(ref.kind) || !Array.isArray(category[ref.kind])) return null
  const question = category[ref.kind].find((q) => q.id === ref.id)
  if (!question) return null
  return { category, kind: ref.kind, question } as ResolvedQuestion
}
