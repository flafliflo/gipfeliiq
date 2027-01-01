import { ranking, type RoomState } from '../domain/room'
import { StakeResult } from './party/Results'
import { Avatar } from './Avatar'

interface Props {
  state: RoomState
  meId: string
}

/** Live-Rangliste: Balken zeigen den Abstand zur Spitze, Gold für die Führung. */
export function Scoreboard({ state, meId }: Props) {
  const rows = ranking(state)
  const top = Math.max(1, rows[0]?.score ?? 0)
  const showDelta = state.phase === 'reveal' || state.phase === 'finished'

  return (
    <ol className="board" aria-label="Rangliste">
      {rows.map((p, i) => (
        <li
          key={p.id}
          className={`board-row${i === 0 && p.score > 0 ? ' is-leader' : ''}${p.id === meId ? ' is-me' : ''}${p.connected ? '' : ' is-away'}`}
          style={{ '--share': `${(p.score / top) * 100}%` } as React.CSSProperties}
        >
          <span className="board-rank">{i + 1}</span>
          <Avatar player={p} size={32} />
          <span className="board-name">
            <span className="board-label">
              {p.name}
              {p.id === meId ? ' (du)' : ''}
              {!p.connected && <span className="board-away"> getrennt</span>}
            </span>
            {state.phase === 'reveal' && !!p.lastBase && (state.settings.speedBonus || p.lastJoker) && (
              <small className="point-parts">
                +{p.lastBase} {state.settings.speedBonus && <span>Tempo +{p.lastBonus}</span>}
                {p.lastJoker && <span>Joker x2</span>}
              </small>
            )}
            {state.phase === 'reveal' && <StakeResult player={p} />}
            {state.settings.teams && <small>{p.roundTeam}</small>}
          </span>
          {showDelta && p.betWon && <span className="board-delta">+25</span>}
          {showDelta && p.lastPoints !== null && <span className="board-delta">+{p.lastPoints}</span>}
          <span className="board-score">{p.score}</span>
        </li>
      ))}
    </ol>
  )
}
