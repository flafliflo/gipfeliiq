// Schema der Fragen-Daten. Alle Texte auf Schweizer Hochdeutsch (ss statt ß).

/** Zuordnen: 4 richtige Paare plus 1 Köder-Antwort, die zu keinem Ziel passt. */
export interface MatchQuestion {
  id: string;
  category: string;
  prompt: string;
  pairs: { target: string; answer: string }[];
  decoy: string;
}

/** Karte: einen Ort auf der Schweizer Karte finden. */
export interface PlaceQuestion {
  id: string;
  category: string;
  /** Was gesucht wird, z. B. „Bellinzona“ */
  name: string;
  /** Kurzer Hinweis, z. B. „Hauptort des Kantons Tessin“ */
  hint: string;
  lat: number;
  lon: number;
}

/** Reihenfolge: Einträge nach einem Zahlenwert sortieren. */
export interface OrderQuestion {
  id: string;
  category: string;
  prompt: string;
  /** Beschriftung der Enden, z. B. „früher“ / „später“ */
  lowLabel: string;
  highLabel: string;
  /** Wird zur Lösung angezeigt, z. B. „m ü. M.“ oder leer bei Jahreszahlen */
  unit: string;
  items: { label: string; value: number }[];
}
