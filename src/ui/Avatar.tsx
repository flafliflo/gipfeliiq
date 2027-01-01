import type { Player } from '../domain/room'

/** Runder Farbpunkt mit Initiale. */
export function Avatar({ player, size = 36 }: { player: Pick<Player, 'name' | 'color'>; size?: number | string }) {
  return (
    <span
      className="avatar"
      aria-hidden
      style={{ '--avatar': `var(--player-${player.color})`, width: size, height: size } as React.CSSProperties}
    >
      {player.name.charAt(0).toUpperCase()}
    </span>
  )
}
