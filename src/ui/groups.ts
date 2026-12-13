import type { CategoryGroup } from '../content/types'

/** Reihenfolge der Kategorie-Gruppen auf der Startseite und in der Auswahl */
export const GROUP_ORDER: CategoryGroup[] = ['Schweiz', 'Sprache', 'Geschichte', 'Kultur', 'Sport', 'Wissen', 'Welt', 'Freizeit']

/** Filter Schweiz / Welt für Kategorien */
export const SCOPE_OPTIONS = [
  { value: 'alle', label: 'Alle' },
  { value: 'schweiz', label: 'Schweiz' },
  { value: 'welt', label: 'Welt' },
] as const
