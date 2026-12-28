import type { Category } from '../content/types'
import { resolveQuestion } from '../domain/pick'
import type { QuestionRef } from '../domain/room'
import { ROUND_SIZE, updateMistakes, type Days } from '../domain/solo'

function validDays(raw: unknown): Days {
  if (!raw || typeof raw !== 'object') return {}
  return Object.fromEntries(Object.entries(raw).filter(([day, scores]) =>
    /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(Date.parse(day)) &&
    new Date(day).toISOString().startsWith(day) && Array.isArray(scores) && scores.length <= ROUND_SIZE &&
    scores.every((n) => Number.isInteger(n) && n >= 0 && n <= 100)))
}

function saved<T>(storage: Storage | undefined, key: string, parse: (raw: unknown) => T) {
  let value = parse(null)
  let cached: string | undefined
  function write(next: T) {
    value = next
    try {
      cached = JSON.stringify(next)
      storage?.setItem(key, cached)
    } catch {
      storage = undefined
    }
  }
  function read() {
    if (storage) {
      try {
        const raw = storage.getItem(key)
        if (raw === cached) return value
        value = parse(raw && JSON.parse(raw))
        cached = raw ?? undefined
        if (raw && raw !== JSON.stringify(value)) write(value)
      } catch {
        // Defekte Daten oder gesperrter Speicher: letzten gültigen Stand behalten.
      }
    }
    return value
  }
  return { read, write }
}

// Ohne Storage bleibt der Stand im Arbeitsspeicher.
export function createSoloStore(storage: Storage | undefined, categories: Category[]) {
  const daily = saved(storage, 'gipfeliiq.daily', validDays)
  const mistakes = saved(storage, 'gipfeliiq.mistakes', (raw): QuestionRef[] => {
    let queue: QuestionRef[] = []
    if (Array.isArray(raw)) {
      for (const r of raw) {
        if (r && typeof r.id === 'string' && typeof r.categoryId === 'string' &&
          ['match', 'order', 'place'].includes(r.kind) && resolveQuestion(categories, r)) {
          queue = updateMistakes(queue, r, 0)
        }
      }
    }
    return queue
  })
  return {
    days: daily.read,
    errors: mistakes.read,
    answer(ref: QuestionRef, points: number, day?: string, index?: number) {
      if (day) {
        const days = daily.read()
        const scores = days[day] ?? []
        if (scores.length !== index || scores.length >= ROUND_SIZE) return false
        daily.write({ ...days, [day]: [...scores, points] })
      }
      mistakes.write(updateMistakes(mistakes.read(), ref, points))
      return true
    },
  }
}

export type SoloStore = ReturnType<typeof createSoloStore>
