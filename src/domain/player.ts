export interface Player {
  id: string
  name: string
  color: string
}

export const MAX_NAME = 20

/** Spielerfarben (Namen der Farb-Tokens in index.css) */
export const PLAYER_COLORS = ['gold', 'glacier', 'rose', 'lime', 'violet', 'orange'] as const

export function safePlayer<T extends Player>(player: T): T {
  const color = PLAYER_COLORS.find(c => c === player.color) ?? PLAYER_COLORS[0]
  return { ...player, color, name: player.name.slice(0, MAX_NAME) }
}
