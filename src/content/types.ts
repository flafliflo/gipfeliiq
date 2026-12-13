// Schema der Fragen-Daten. Alle Texte auf Schweizer Hochdeutsch (ss statt ß).
// Die Kategorie steht an der Kategorie, nicht an jeder Frage.

/** Zuordnen: 4 richtige Paare plus 1 Köder-Antwort, die zu keinem Ziel passt. */
export interface MatchQuestion {
  id: string
  prompt: string
  pairs: { target: string; answer: string }[]
  decoy: string
  /**
   * Ziele als Bild statt Text: „emoji“ = Ziel ist ein Emoji-Rätsel (gross dargestellt),
   * „country“ = Ziel ist ein Ländername und wird als Umriss gezeichnet (Name erst in der Auflösung).
   * „photo“ = Ziel ist ein Schlüssel in photos.ts und wird als Foto gezeigt (mit Urheber und Lizenz).
   */
  pictures?: 'emoji' | 'country' | 'photo'
}

/** Karte: einen Ort auf der Schweizer Karte oder der Weltkarte finden. */
export interface PlaceQuestion {
  id: string
  /** Was gesucht wird, z. B. „Bellinzona“ */
  name: string
  /** Kurzer Hinweis, z. B. „Hauptort des Kantons Tessin“ */
  hint: string
  lat: number
  lon: number
  /** Auf welcher Karte gefragt wird; ohne Angabe die Schweizer Karte */
  map?: 'world'
}

/** Reihenfolge: 5 Einträge nach einem Zahlenwert sortieren (aufsteigend = richtig). */
export interface OrderQuestion {
  id: string
  prompt: string
  /** Beschriftung der Enden, z. B. „früher“ / „später“ */
  lowLabel: string
  highLabel: string
  /** Wird zur Lösung angezeigt, z. B. „m ü. M.“ oder leer bei Jahreszahlen */
  unit: string
  items: { label: string; value: number }[]
}

export type CategoryGroup = 'Schweiz' | 'Sprache' | 'Geschichte' | 'Kultur' | 'Sport' | 'Wissen' | 'Welt' | 'Freizeit'

export type CategoryScope = 'schweiz' | 'welt'

export interface Category {
  /** Kurz, klein, mit Bindestrich, gleich wie der Dateiname, z. B. „kantone“ */
  id: string
  /** Anzeigename, z. B. „Kantone & Hauptorte“ */
  name: string
  group: CategoryGroup
  /** Schweiz-Thema oder Weltwissen (für den Filter Schweiz / Welt / Gemischt) */
  scope: CategoryScope
  /** Name eines Icons aus lucide-react, z. B. „Mountain“ */
  icon: string
  match: MatchQuestion[]
  order: OrderQuestion[]
  place: PlaceQuestion[]
}

export type QuestionKind = 'match' | 'order' | 'place'

export function questionCount(category: Category): number {
  return category.match.length + category.order.length + category.place.length
}
