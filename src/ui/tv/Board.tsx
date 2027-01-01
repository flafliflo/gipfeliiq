import type { GameMaps } from '../../content/maps'
import { photos } from '../../content/photos'
import { createMatch, correctAnswer } from '../../domain/matching'
import { createOrder, solution } from '../../domain/ordering'
import type { ResolvedQuestion } from '../../domain/pick'
import { createRng, seedFrom } from '../../domain/random'
import type { RoomPlayer, RoomState } from '../../domain/room'
import type { Draft } from '../../multiplayer/session'
import { AnswerBoard } from '../AnswerBoard'
import { CountryShape } from '../CountryShape'
import { formatValue } from '../format'
import { PhotoCredit } from '../PhotoCredit'

interface Props {
  resolved: ResolvedQuestion
  maps: GameMaps
  state: RoomState
  turn?: RoomPlayer
  draft: Draft | null
}

export function Board({ resolved, maps, state, turn, draft }: Props) {
  const reveal = state.phase === 'reveal'
  const rng = createRng(seedFrom(`${state.code}:${state.index}:${resolved.question.id}`))
  const live = turn && draft?.playerId === turn.id ? draft.detail : null
  if (resolved.kind === 'place') {
    const entries = reveal ? state.players.map(player => ({ player, detail: player.lastAnswer ?? null }))
      : turn ? [{ player: turn, detail: live }] : []
    return <AnswerBoard resolved={resolved} maps={maps} entries={entries} showSolution={reveal} />
  }
  if (resolved.kind === 'order') {
    const q = resolved.question
    const items = reveal ? solution(q) : createOrder(q, rng)
    const labels = !reveal && live?.kind === 'order' ? live.order : items.map(item => item.label)
    return <div className="tv-order" aria-label="Reihenfolge">{labels.map((label, i) =>
      <div key={label}><span>{label}</span>{reveal && <strong>{formatValue(items[i].value, q.unit)}</strong>}</div>)}</div>
  }
  const q = resolved.question
  const { targets, answers } = createMatch(q, rng)
  return <div className={`tv-match${reveal ? ' is-reveal' : ''}${q.pictures ? ' is-picture' : ''}`}>
    <div aria-label="Ziele">{targets.map((target,i) => {
      const photo = q.pictures === 'photo' && photos[target]
      const answer = reveal ? correctAnswer(q, target) : live?.kind === 'match' && live.assignment[target]
      return <div key={target}>
        {q.pictures === 'country' ? <CountryShape country={target} label={'Umriss ' + (i + 1)} /> :
          photo ? <><img src={photo.src} alt={'Foto ' + (i + 1)} /><PhotoCredit photo={photo} showSource={reveal} /></> :
            q.pictures === 'emoji' ? <span className="tv-flag">{target}</span> : target}
        {answer && <strong>{answer}</strong>}
      </div>
    })}</div>
    {!reveal && <div aria-label="Auswahl">{answers.map(answer => <div key={answer}>{answer}</div>)}</div>}
  </div>
}
