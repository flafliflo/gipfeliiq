// Welche Kategorien vorausgewählt sind und wie nach Schweiz/Welt gefiltert wird.
import { shuffle, type Rng } from './random'
import type { Category, CategoryScope } from '../content/types'

export type ScopeFilter = 'alle' | CategoryScope

interface Scoped extends Partial<Pick<Category, 'match' | 'place'>> {
  id: string
  scope: CategoryScope
}

export const DEFAULT_PICKS = 6

export function filterByScope<T extends Scoped>(categories: T[], filter: ScopeFilter): T[] {
  return filter === 'alle' ? categories : categories.filter((c) => c.scope === filter)
}

export function colorfulMix(categories: Scoped[], rng: Rng, previous: string[] = [], n = DEFAULT_PICKS) {
  const pool = shuffle(categories, rng)
  // Zwei Plätze für Bilder und Karten reservieren, einen für eine neue Kategorie.
  const reserved = [
    pool.find(c => c.match?.some(q => q.pictures)),
    pool.find(c => c.place?.length),
    previous.length === n ? pool.find(c => !previous.includes(c.id)) : undefined,
  ].filter(c => c !== undefined)
  const ordered = [...new Set([...reserved, ...pool])]
  return [
    ...filterByScope(ordered, 'schweiz').slice(0, Math.ceil(n / 2)),
    ...filterByScope(ordered, 'welt').slice(0, Math.floor(n / 2)),
  ].map(c => c.id)
}

/**
 * Vorauswahl für einen neuen Raum: die oft gespielten Kategorien (die es noch gibt).
 * Ohne Verlauf eine Mischung aus Schweiz und Welt.
 */
export function defaultSelection(categories: Scoped[], favorites: string[], rng: Rng, n = DEFAULT_PICKS): string[] {
  const known = new Set(categories.map((c) => c.id))
  const fav = favorites.filter((id) => known.has(id)).slice(0, n)
  if (fav.length > 0) return fav
  return colorfulMix(categories, rng, [], n)
}
