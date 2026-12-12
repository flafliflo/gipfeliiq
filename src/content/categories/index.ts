// Sammelt automatisch alle Kategorie-Dateien in diesem Ordner (eine Datei = eine Kategorie).
import type { Category } from '../types'

const modules = import.meta.glob<{ default: Category }>('./*.ts', { eager: true })

export const categories: Category[] = Object.entries(modules)
  .filter(([path]) => !path.endsWith('index.ts'))
  .map(([, mod]) => mod.default)
  .sort((a, b) => a.name.localeCompare(b.name, 'de-CH'))
