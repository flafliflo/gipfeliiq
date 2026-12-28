// Startseite und Spiel teilen denselben Ersatz, wenn schon der Zugriff gesperrt ist.
const data = new Map<string, string>()
const fallback: Storage = {
  get length() {
    return data.size
  },
  key: (index) => [...data.keys()][index] ?? null,
  getItem: (key) => data.get(key) ?? null,
  setItem: (key, value) => {
    data.set(key, value)
  },
  removeItem: (key) => {
    data.delete(key)
  },
  clear: () => data.clear(),
}

export function browserStorage(browser: Pick<Window, 'localStorage'> = globalThis): Storage {
  try {
    return browser.localStorage ?? fallback
  } catch {
    return fallback
  }
}
