export interface Settings {
  sound: boolean
  confetti: boolean
}

export interface EffectStore {
  read(): Settings
  write(settings: Settings): void
}

const key = 'gipfeliiq.effects'

// Ohne Speicher oder bei gesperrtem Zugriff bleiben die Werte im Arbeitsspeicher.
export function createEffectStore(storage?: Pick<Storage, 'getItem' | 'setItem'>): EffectStore {
  let current = { sound: true, confetti: true }
  try {
    const saved = JSON.parse(storage?.getItem(key) ?? 'null')
    if (typeof saved?.sound === 'boolean' && typeof saved.confetti === 'boolean') {
      current = { sound: saved.sound, confetti: saved.confetti }
    }
  } catch {
    // Ungültige Daten ignorieren.
  }
  return {
    read: () => ({ ...current }),
    write(settings) {
      current = { ...settings }
      try {
        storage?.setItem(key, JSON.stringify(current))
      } catch {
        // Die Änderung gilt weiterhin für diese Sitzung.
      }
    },
  }
}
