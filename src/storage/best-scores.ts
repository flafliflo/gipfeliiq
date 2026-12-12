// Bestwerte pro Modus. Port + zwei Adapter (Speicher im Browser oder nur im Arbeitsspeicher).
// Schlüssel: Kategorie-ID oder z. B. „schnell“ für gemischte Runden
export type ModeId = string

export interface BestScoreStore {
  get(mode: ModeId): number
  /** Speichert den Wert, falls er höher ist. Gibt true zurück bei neuem Bestwert. */
  record(mode: ModeId, score: number): boolean
}

const KEY = 'gipfeliiq.best'

function createStore(initial: Partial<Record<ModeId, number>>, persist: (data: object) => void): BestScoreStore {
  const data = { ...initial }
  return {
    get: (mode) => data[mode] ?? 0,
    record(mode, score) {
      if (score <= (data[mode] ?? 0)) return false
      data[mode] = score
      persist(data)
      return true
    },
  }
}

export function createMemoryBestScores(): BestScoreStore {
  return createStore({}, () => {})
}

export function createLocalBestScores(storage: Storage | undefined = globalThis.localStorage): BestScoreStore {
  let initial: Partial<Record<ModeId, number>> = {}
  try {
    const raw = storage?.getItem(KEY)
    if (raw) initial = JSON.parse(raw)
  } catch {
    initial = {}
  }
  return createStore(initial, (data) => {
    try {
      storage?.setItem(KEY, JSON.stringify(data))
    } catch {
      // Speicher voll oder gesperrt: Bestwert gilt dann nur für diese Sitzung
    }
  })
}
