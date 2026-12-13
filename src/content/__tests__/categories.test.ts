import { CATEGORY_ICONS } from '../../ui/category-icons'
import { describe, expect, it } from 'vitest'
import { categories } from '../categories'
import { countryShapes } from '../country-shapes'
import { photos } from '../photos'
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
  it('hat Kategorien mit Fragen auf der Weltkarte', () => {
    const world = categories.filter((c) => c.place.some((q) => q.map === 'world'))
    expect(world.length).toBeGreaterThanOrEqual(2)
  })

  it('hat mehr Welt- als Schweiz-Kategorien (Schweiz höchstens 45 %)', () => {
    for (const c of categories) expect(['schweiz', 'welt'], c.id).toContain(c.scope)
    const swiss = categories.filter((c) => c.scope === 'schweiz').length
    expect(swiss / categories.length).toBeLessThanOrEqual(0.45)
  })

  it('hat Bildfragen: Länder-Umrisse und Emoji-Rätsel', () => {
    const kinds = new Set(categories.flatMap((c) => c.match.map((q) => q.pictures)))
    expect(kinds).toContain('country')
    expect(kinds).toContain('emoji')
    expect(kinds).toContain('photo')
  })

  it('verwendet nur freie Fotos von Wikimedia mit Urheber und Lizenz', () => {
    for (const [name, p] of Object.entries(photos)) {
      expect(p.src, name).toMatch(/^https:\/\/(upload|thumb)\.wikimedia\.org\//)
      expect(p.page, name).toMatch(/^https:\/\/commons\.wikimedia\.org\//)
      expect(p.author.trim(), name).not.toBe('')
      expect(p.license, name).toMatch(/^(CC0|Public domain|PD|CC BY(-SA)? \d(\.\d)?)/i)
    }
  })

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

// Grenzen der beiden Spielkarten (die Weltkarte zeigt keine Antarktis)
const SWISS_BOX = { minLat: 45.8, maxLat: 47.85, minLon: 5.95, maxLon: 10.5 }
const WORLD_BOX = { minLat: -56, maxLat: 72, minLon: -180, maxLon: 180 }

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

  it('hat gültige Bildfragen (Umriss vorhanden, Emoji-Rätsel ohne Buchstaben)', () => {
    for (const q of category.match) {
      for (const { target } of q.pairs) {
        if (q.pictures === 'country') expect(countryShapes[target], `${q.id}: ${target}`).toBeDefined()
        if (q.pictures === 'emoji') expect(target, q.id).not.toMatch(/[A-Za-zÀ-ÿ0-9]/)
        if (q.pictures === 'photo') expect(photos[target], `${q.id}: ${target}`).toBeDefined()
      }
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

  it('hat Orte innerhalb der jeweiligen Karte und ohne Doppelte', () => {
    for (const q of category.place) {
      const box = q.map === 'world' ? WORLD_BOX : SWISS_BOX
      expect(q.lat, q.id).toBeGreaterThanOrEqual(box.minLat)
      expect(q.lat, q.id).toBeLessThanOrEqual(box.maxLat)
      expect(q.lon, q.id).toBeGreaterThanOrEqual(box.minLon)
      expect(q.lon, q.id).toBeLessThanOrEqual(box.maxLon)
    }
    const names = category.place.map((q) => q.name)
    expect(new Set(names).size).toBe(names.length)
  })
})
