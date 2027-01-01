import { guesses, nominations } from '../../domain/party'
import type { RoomPlayer, RoomState } from '../../domain/room'
import { Avatar } from '../Avatar'
import { formatValue } from '../format'

export function StakeResult({ player }: { player: RoomPlayer }) {
  if (player.stakeWon === undefined) return null
  return <small className="stake-result">{player.stakeWon ? 'Einsatz gewonnen: +' : 'Einsatz verloren: −'}{player.stake}</small>
}

export function Results({ state }: { state: RoomState }) {
  const ref = state.questions[state.index]
  const { answer, unit } = ref.party!
  const names = (players: RoomPlayer[]) => players.map(p => p.name).join(', ')
  const number = (n: number) => formatValue(n, unit === 'Jahr' ? '' : unit ?? '')
  return <div className="party-results">
    {ref.kind === 'estimate' && <>
      <strong>{number(Number(answer))}</strong>
      {guesses(state.players, Number(answer)).map(({ player, value, distance }) =>
        <div key={player.id}><Avatar player={player} size="1.4em" />{player.name}
          <b>{number(value)}</b><small>Abstand {distance.toLocaleString('de-CH')}</small></div>)}
    </>}
    {ref.kind === 'bluff' && state.options?.map(({ text, by }, i) => {
      const voters = state.players.filter(p => p.lastAnswer?.kind === 'vote' && p.lastAnswer.option === i)
      return <div key={text} className={text === answer ? 'truth' : ''}>
        <b>{text}</b>
        <small>{text === answer ? 'Richtig' : by.length ? 'Bluff von ' + names(state.players.filter(p => by.includes(p.id))) : 'Ablenkung'}</small>
        <small>{voters.length ? 'Gewählt von ' + names(voters) : 'Keine Stimmen'}</small>
      </div>
    })}
    {ref.kind === 'who' && nominations(state.players).map(({ player, voters }) =>
      <div key={player.id}><Avatar player={player} size="1.4em" /><b>{player.name} ({voters.length})</b>
        <small>{names(voters) || 'Keine Stimmen'}</small></div>)}
  </div>
}
