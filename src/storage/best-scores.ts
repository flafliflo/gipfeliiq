// Bestwerte pro Modus. Port + zwei Adapter (Speicher im Browser oder nur im Arbeitsspeicher).
// Schlüssel: Kategorie-ID oder z. B. „schnell“ für gemischte Runden
export type ModeId = string

export interface BestScoreStore {
  get(mode: ModeId): number
  /** Speichert den Wert, falls er höher ist. Gibt true zurück bei neuem Bestwert. */
  record(mode: ModeId, score: number): boolean
}

const KEY = 'gipfeliiq.best'

function createStore(read: () => Partial<Record<ModeId, number>>, persist: (data: object) => void): BestScoreStore {
  const data = { ...read() }
  return {
    get: (mode) => data[mode] ?? 0,
    record(mode, score) {
      for (const [key, value] of Object.entries(read())) {
        if (typeof value === 'number' && value > (data[key] ?? 0)) data[key] = value
      }
      if (score <= (data[mode] ?? 0)) return false
      data[mode] = score
      persist(data)
      return true
    },
  }
}

export function createMemoryBestScores(): BestScoreStore {
  return createStore(() => ({}), () => {})
}

export function createLocalBestScores(storage: Storage | undefined = globalThis.localStorage): BestScoreStore {
  return createStore(() => {
    try {
      return JSON.parse(storage?.getItem(KEY) ?? '{}') ?? {}
    } catch {
      return {}
    }
  }, (data) => {
    try {
      storage?.setItem(KEY, JSON.stringify(data))
    } catch {
      // Speicher voll oder gesperrt: Bestwert gilt dann nur für diese Sitzung
    }
  })
}
