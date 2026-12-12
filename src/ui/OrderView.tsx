import { ArrowDown, ArrowUp, Check, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { OrderQuestion } from '../content/types'
import { createOrder, moveItem, scoreOrder } from '../domain/ordering'
import type { Rng } from '../domain/random'
import { Feedback } from './Feedback'
import { formatValue } from './format'

interface Props {
  question: OrderQuestion
  rng: Rng
  onDone: (points: number) => void
  categoryName: string
  /** Multiplayer-Modus: Punkte sofort beim Prüfen melden, kein Weiter-Knopf */
  live?: boolean
  onChecked?: (points: number) => void
}

export function OrderView({ question, rng, onDone, categoryName, live, onChecked }: Props) {
  const initial = useMemo(() => createOrder(question, rng), [question, rng])
  const [items, setItems] = useState(initial)
  const [checked, setChecked] = useState(false)
  const score = checked ? scoreOrder(items) : null
  // Richtiger Platz (1-basiert) pro Eintrag, für die Lösung nach dem Prüfen
  const rank = new Map([...items].sort((a, b) => a.value - b.value).map((item, i) => [item.label, i + 1]))

  return (
    <section className="question" aria-labelledby="q-title">
      <p className="question-category">{categoryName}</p>
      <h2 id="q-title" className="question-title">
        {question.prompt}
      </h2>

      <div className="order">
        <p className="order-end">{question.lowLabel}</p>
        <ol className="order-list" aria-label="Reihenfolge">
          {items.map((item, index) => {
            const ok = score?.results[index]
            return (
              <li
                key={item.label}
                data-label={item.label}
                className={`order-item${score ? (ok ? ' is-right' : ' is-wrong') : ''}`}
              >
                <span className="order-rank" aria-hidden>
                  {index + 1}
                </span>
                <span className="order-label">
                  {item.label}
                  {score && (
                    <span className="order-value">
                      {formatValue(item.value, question.unit)}
                      {!ok && <span className="order-fix">gehört auf Platz {rank.get(item.label)}</span>}
                    </span>
                  )}
                </span>
                {score ? (
                  ok ? <Check aria-label="richtig" size={20} /> : <X aria-label="falsch" size={20} />
                ) : (
                  <span className="order-buttons">
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`${item.label} nach oben`}
                      disabled={index === 0}
                      onClick={() => setItems((list) => moveItem(list, index, -1))}
                    >
                      <ArrowUp aria-hidden size={20} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`${item.label} nach unten`}
                      disabled={index === items.length - 1}
                      onClick={() => setItems((list) => moveItem(list, index, 1))}
                    >
                      <ArrowDown aria-hidden size={20} />
                    </button>
                  </span>
                )}
              </li>
            )
          })}
        </ol>
        <p className="order-end">{question.highLabel}</p>
      </div>

      {score ? (
        <Feedback
          message={`${score.correct} von ${items.length} an der richtigen Stelle`}
          points={score.points}
          live={live} onNext={() => onDone(score.points)}
        />
      ) : (
        <div className="actions">
          <p className="hint">Mit den Pfeilen umsortieren: oben {question.lowLabel}, unten {question.highLabel}.</p>
          <button type="button" className="btn btn-primary" onClick={() => {
              setChecked(true)
              onChecked?.(scoreOrder(items).points)
            }}>
            Prüfen
          </button>
        </div>
      )}
    </section>
  )
}
