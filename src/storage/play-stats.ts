// Wie oft welche Kategorie gespielt wurde (für vorausgewählte Lieblingskategorien).
// Port + zwei Adapter, wie bei den Bestwerten.
export interface PlayStats {
  /** Einmal pro Runde mit den gespielten Kategorien aufrufen */
  record(categoryIds: string[]): void
  /** Die n am häufigsten gespielten Kategorien, häufigste zuerst */
  favorites(n: number): string[]
}

const KEY = 'gipfeliiq.plays'

function createStats(initial: Record<string, number>, persist: (data: Record<string, number>) => void): PlayStats {
  const counts = { ...initial }
  return {
    record(ids) {
      for (const id of ids) counts[id] = (counts[id] ?? 0) + 1
      persist(counts)
    },
    favorites(n) {
      return Object.entries(counts)
        .filter(([, c]) => c > 0)
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, n)
        .map(([id]) => id)
    },
  }
}

export function createMemoryPlayStats(): PlayStats {
  return createStats({}, () => {})
}

export function createLocalPlayStats(storage: Storage | undefined = globalThis.localStorage): PlayStats {
  let initial: Record<string, number> = {}
  try {
    const parsed = JSON.parse(storage?.getItem(KEY) ?? '{}')
    if (parsed && typeof parsed === 'object') initial = parsed
  } catch {
    initial = {}
  }
  return createStats(initial, (data) => {
    try {
      storage?.setItem(KEY, JSON.stringify(data))
    } catch {
      // Speicher voll oder gesperrt: dann eben nur für diese Sitzung
    }
  })
}
