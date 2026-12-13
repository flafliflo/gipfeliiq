// Welche Kategorien vorausgewählt sind und wie nach Schweiz/Welt gefiltert wird.
import type { CategoryScope } from '../content/types'

export type ScopeFilter = 'alle' | CategoryScope

interface Scoped {
  id: string
  scope: CategoryScope
}

export const DEFAULT_PICKS = 6

export function filterByScope<T extends Scoped>(categories: T[], filter: ScopeFilter): T[] {
  return filter === 'alle' ? categories : categories.filter((c) => c.scope === filter)
}

/**
 * Vorauswahl für einen neuen Raum: die oft gespielten Kategorien (die es noch gibt).
 * Ohne Verlauf eine Mischung aus Schweiz und Welt.
 */
export function defaultSelection(categories: Scoped[], favorites: string[], n = DEFAULT_PICKS): string[] {
  const known = new Set(categories.map((c) => c.id))
  const fav = favorites.filter((id) => known.has(id)).slice(0, n)
  if (fav.length > 0) return fav
  const swiss = categories.filter((c) => c.scope === 'schweiz').slice(0, Math.ceil(n / 2))
  const world = categories.filter((c) => c.scope === 'welt').slice(0, n - swiss.length)
  return [...swiss, ...world].map((c) => c.id)
}
