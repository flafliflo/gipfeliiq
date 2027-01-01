import { guesses, nominations } from '../../domain/party'
import type { RoomPlayer, RoomState } from '../../domain/room'
import { Avatar } from '../Avatar'
import { formatValue } from '../format'

export function StakeResult({ player, short }: { player: RoomPlayer, short?: boolean }) {
  if (player.stakeWon === undefined) return null
  const label = short ? 'Einsatz ' : player.stakeWon ? 'Einsatz gewonnen: ' : 'Einsatz verloren: '
  return <small className={'stake-result ' + (player.stakeWon ? 'is-won' : 'is-lost')}>{label}{player.stakeWon ? '+' : '−'}{player.stake}</small>
}

const names = (players: RoomPlayer[]) => players.map(p => p.name).join(', ')

/** Oben gross die Lösung, darunter, wer was getippt, erfunden oder gewählt hat. */
export function Results({ state }: { state: RoomState }) {
  const ref = state.questions[state.index]
  const { answer, unit } = ref.party!
  if (ref.kind === 'estimate') {
    const list = guesses(state.players, Number(answer))
    const number = (n: number) => formatValue(n, unit === 'Jahr' ? '' : unit ?? '')
    return <div className="party-results">
      <div className="truth"><strong>{number(Number(answer))}</strong>{!list.length && <small>Niemand hat geschätzt</small>}</div>
      {list.map(({ player, value, distance }) => <div key={player.id}>
        <Avatar player={player} size="1.6em" /><span>{player.name}</span><b>{number(value)}</b>
        <small>{distance ? distance.toLocaleString('de-CH') + ' daneben' : 'Genau richtig'}</small>
      </div>)}
    </div>
  }
  if (ref.kind === 'who') {
    const list = nominations(state.players).filter(n => n.voters.length)
    const top = list[0]?.voters.length ?? 0
    const chosen = list.filter(n => n.voters.length === top).map(n => n.player)
    return <div className="party-results">
      <div className="truth"><strong>{top > 1 ? names(chosen) : top ? 'Ihr seid euch gar nicht einig' : 'Niemand hat gewählt'}</strong></div>
      {list.map(({ player, voters }) => <div key={player.id}>
        <Avatar player={player} size="1.6em" /><span>{player.name}</span><b>{voters.length === 1 ? '1 Stimme' : voters.length + ' Stimmen'}</b>
        <small>Gewählt von {names(voters)}</small>
      </div>)}
    </div>
  }
  const options = (state.options ?? []).map(({ text, by }, i) => ({
    text, authors: state.players.filter(p => by.includes(p.id)),
    voters: state.players.filter(p => p.lastAnswer?.kind === 'vote' && p.lastAnswer.option === i),
  }))
  const truth = options.find(o => o.text === answer)
  return <div className="party-results">
    <div className="truth"><strong>{answer}</strong>
      <small>{truth?.voters.length ? 'Gefunden von ' + names(truth.voters) : 'Niemand hat es gefunden'}</small></div>
    {options.filter(o => o !== truth && (o.authors.length || o.voters.length)).sort((a, b) => b.voters.length - a.voters.length)
      .map(({ text, authors, voters }) => <div key={text}>
        <span>«{text}»</span>
        <small>{authors.length ? 'Bluff von ' + names(authors) : 'Falsche Fährte'}</small>
        {voters.length > 0 && <small className="is-lost">Reingefallen: {names(voters)}</small>}
      </div>)}
  </div>
}
