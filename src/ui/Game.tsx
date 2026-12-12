import { X } from 'lucide-react'
import { useState } from 'react'
import type { MatchQuestion, OrderQuestion, PlaceQuestion } from '../content/types'
import type { Rng } from '../domain/random'
import { MapView, type Lake } from './MapView'
import { MatchView } from './MatchView'
import type { ModeInfo } from './modes'
import { OrderView } from './OrderView'

export type RoundQuestions =
  | { mode: 'match'; questions: MatchQuestion[] }
  | { mode: 'map'; questions: PlaceQuestion[] }
  | { mode: 'order'; questions: OrderQuestion[] }

interface Props {
  info: ModeInfo
  round: RoundQuestions
  rng: Rng
  outline: [number, number][]
  lakes: Lake[]
  onFinish: (total: number) => void
  onCancel: () => void
}

export function Game({ info, round, rng, outline, lakes, onFinish, onCancel }: Props) {
  const [index, setIndex] = useState(0)
  const [total, setTotal] = useState(0)
  const count = round.questions.length

  function next(points: number) {
    const sum = total + points
    if (index + 1 >= count) onFinish(sum)
    else {
      setTotal(sum)
      setIndex(index + 1)
    }
  }

  let view
  if (round.mode === 'match') {
    const q = round.questions[index]
    view = <MatchView key={q.id} question={q} rng={rng} onDone={next} />
  } else if (round.mode === 'map') {
    const q = round.questions[index]
    view = <MapView key={q.id} question={q} outline={outline} lakes={lakes} onDone={next} />
  } else {
    const q = round.questions[index]
    view = <OrderView key={q.id} question={q} rng={rng} onDone={next} />
  }

  return (
    <main className="game">
      <header className="game-bar">
        <button type="button" className="icon-btn" aria-label="Runde abbrechen" onClick={onCancel}>
          <X aria-hidden size={22} />
        </button>
        <div className="game-progress">
          <span className="game-mode">{info.name}</span>
          <span>
            Frage {index + 1} von {count}
          </span>
          <span className="trail" aria-hidden>
            {round.questions.map((q, i) => (
              <span key={q.id} className={`trail-step${i < index ? ' is-done' : ''}${i === index ? ' is-current' : ''}`} />
            ))}
          </span>
        </div>
        <span className="game-score" aria-label={`${total} Punkte`}>
          {total}
        </span>
      </header>
      {view}
    </main>
  )
}
