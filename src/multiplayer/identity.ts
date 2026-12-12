// Anmelden mit Namen: Name, Farbe und eine zufällige, stabile Spieler-ID im Browser.
import type { Rng } from '../domain/random'
import type { Player } from '../domain/room'

const KEY = 'gipfeliiq.player'
export const MAX_NAME = 20

/** Spielerfarben (Namen der Farb-Tokens in index.css) */
export const PLAYER_COLORS = ['gold', 'glacier', 'rose', 'lime', 'violet', 'orange'] as const

export const COLOR_LABELS: Record<string, string> = {
  gold: 'Gold',
  glacier: 'Gletscher',
  rose: 'Rose',
  lime: 'Moos',
  violet: 'Enzian',
  orange: 'Abendrot',
}

export function validateName(name: string): string | null {
  const trimmed = name.trim()
  if (!trimmed) return 'Bitte gib einen Namen ein.'
  if (trimmed.length > MAX_NAME) return `Höchstens ${MAX_NAME} Zeichen.`
  return null
}

export function loadIdentity(storage: Storage | undefined = globalThis.localStorage): Player | null {
  try {
    const raw = storage?.getItem(KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    return typeof data?.id === 'string' && typeof data?.name === 'string' ? data : null
  } catch {
    return null
  }
}

export function saveIdentity(
  storage: Storage | undefined,
  input: { name: string; color: string },
  rng: Rng,
): Player {
  const existing = loadIdentity(storage)
  const id = existing?.id ?? Array.from({ length: 12 }, () => Math.floor(rng() * 36).toString(36)).join('')
  const player = { id, name: input.name.trim(), color: input.color }
  try {
    storage?.setItem(KEY, JSON.stringify(player))
  } catch {
    // Speicher gesperrt: gilt dann nur für diese Sitzung
  }
  return player
}
