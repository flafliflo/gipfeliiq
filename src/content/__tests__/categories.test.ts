import { CATEGORY_ICONS } from '../../ui/category-icons'
import { describe, expect, it } from 'vitest'
import { categories } from '../categories'
import { questionCount, type Category } from '../types'

// Sammelt rekursiv alle Strings aus einem Wert. `unit` darf leer sein (Jahreszahlen).
function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(collectStrings)
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, v]) => (key === 'unit' && v === '' ? [] : collectStrings(v)))
  }
  return []
}

const MIN_CATEGORIES = 40
const MIN_QUESTIONS = 25

const byId = (c: Category) => [c.id, c] as const

describe('Kategorien insgesamt', () => {
  it(`hat mindestens ${MIN_CATEGORIES} Kategorien`, () => {
    expect(categories.length).toBeGreaterThanOrEqual(MIN_CATEGORIES)
  })

  it('hat eindeutige Kategorie-IDs und Namen', () => {
    expect(new Set(categories.map((c) => c.id)).size).toBe(categories.length)
    expect(new Set(categories.map((c) => c.name)).size).toBe(categories.length)
  })

  it('hat global eindeutige Fragen-IDs', () => {
    const ids = categories.flatMap((c) => [...c.match, ...c.order, ...c.place].map((q) => q.id))
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i)
    expect(dupes).toEqual([])
  })
})

describe.each(categories.map(byId))('Kategorie %s', (_id, category) => {
  it(`hat mindestens ${MIN_QUESTIONS} Fragen`, () => {
    expect(questionCount(category)).toBeGreaterThanOrEqual(MIN_QUESTIONS)
  })

  it('verwendet ein existierendes Icon', () => {
    expect(CATEGORY_ICONS).toHaveProperty(category.icon)
  })

  it('enthält kein ß und keine leeren Texte', () => {
    const strings = collectStrings(category)
    expect(strings.filter((s) => s.includes('ß'))).toEqual([])
    expect(strings.filter((s) => s.trim() === '')).toEqual([])
  })

  it('hat gültige Zuordnungs-Fragen (4 Paare, eindeutig, Köder passt nirgends)', () => {
    for (const q of category.match) {
      const targets = q.pairs.map((p) => p.target)
      const answers = q.pairs.map((p) => p.answer)
      expect(q.pairs, q.id).toHaveLength(4)
      expect(new Set(targets).size, q.id).toBe(4)
      expect(new Set(answers).size, q.id).toBe(4)
      expect(answers, q.id).not.toContain(q.decoy)
      expect(targets, q.id).not.toContain(q.decoy)
    }
  })

  it('hat keine doppelten Zuordnungs-Fragen', () => {
    const keys = category.match.map((q) => q.pairs.map((p) => `${p.target}=${p.answer}`).sort().join('|'))
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('hat gültige Reihenfolge-Fragen (5 Einträge, verschiedene Werte und Namen)', () => {
    for (const q of category.order) {
      expect(q.items, q.id).toHaveLength(5)
      expect(new Set(q.items.map((i) => i.value)).size, q.id).toBe(5)
      expect(new Set(q.items.map((i) => i.label)).size, q.id).toBe(5)
    }
  })

  it('hat Orte nur innerhalb der Schweiz und ohne Doppelte', () => {
    for (const q of category.place) {
      expect(q.lat, q.id).toBeGreaterThanOrEqual(45.8)
      expect(q.lat, q.id).toBeLessThanOrEqual(47.85)
      expect(q.lon, q.id).toBeGreaterThanOrEqual(5.95)
      expect(q.lon, q.id).toBeLessThanOrEqual(10.5)
    }
    const names = category.place.map((q) => q.name)
    expect(new Set(names).size).toBe(names.length)
  })
})
