import { X } from 'lucide-react'
import { useState } from 'react'
import type { ResolvedQuestion } from '../domain/pick'
import type { Rng } from '../domain/random'
import type { Lake } from './MapView'
import { QuestionView } from './QuestionView'

interface Props {
  title: string
  questions: ResolvedQuestion[]
  rng: Rng
  outline: [number, number][]
  lakes: Lake[]
  onFinish: (total: number) => void
  onCancel: () => void
}

export function SoloGame({ title, questions, rng, outline, lakes, onFinish, onCancel }: Props) {
  const [index, setIndex] = useState(0)
  const [total, setTotal] = useState(0)
  const current = questions[index]

  function next(points: number) {
    const sum = total + points
    if (index + 1 >= questions.length) onFinish(sum)
    else {
      setTotal(sum)
      setIndex(index + 1)
    }
  }

  return (
    <main className="game">
      <header className="game-bar">
        <button type="button" className="icon-btn" aria-label="Runde abbrechen" onClick={onCancel}>
          <X aria-hidden size={22} />
        </button>
        <div className="game-progress">
          <span className="game-mode">{title}</span>
          <span>
            Frage {index + 1} von {questions.length}
          </span>
          <Trail count={questions.length} index={index} />
        </div>
        <span className="game-score" aria-label={`${total} Punkte`}>
          {total}
        </span>
      </header>
      <QuestionView
        key={`${current.category.id}-${current.question.id}`}
        resolved={current}
        rng={rng}
        outline={outline}
        lakes={lakes}
        onDone={next}
      />
    </main>
  )
}

export function Trail({ count, index }: { count: number; index: number }) {
  return (
    <span className="trail" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={`trail-step${i < index ? ' is-done' : ''}${i === index ? ' is-current' : ''}`} />
      ))}
    </span>
  )
}
