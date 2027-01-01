import { useAutoSubmit } from './useAutoSubmit'
import { ArrowDown, ArrowUp, Check, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { OrderQuestion } from '../content/types'
import { createOrder, moveItem, scoreOrder } from '../domain/ordering'
import type { Rng } from '../domain/random'
import type { AnswerDetail } from '../domain/room'
import { Feedback } from './Feedback'
import { formatValue } from './format'

interface Props {
  question: OrderQuestion
  rng: Rng
  onDone: (points: number) => void
  categoryName: string
  /** Im Raum: kurz vorher wird Angefangenes von selbst abgegeben */
  deadline?: number | null
  /** Multiplayer-Modus: Punkte sofort beim Prüfen melden, kein Weiter-Knopf */
  live?: boolean
  onChecked?: (points: number, detail: AnswerDetail) => void
  /** Zwischenstand bei jeder Änderung (Zuschauer im Modus „abwechselnd“) */
  onDraft?: (detail: AnswerDetail) => void
}

export function OrderView({ question, rng, onDone, categoryName, live, deadline, onChecked, onDraft }: Props) {
  const initial = useMemo(() => createOrder(question, rng), [question, rng])
  const [moved, setMoved] = useState(false)
  const [items, setItems] = useState(initial)
  const [checked, setChecked] = useState(false)
  const detail = (list: typeof items): AnswerDetail => ({ kind: 'order', order: list.map((i) => i.label) })

  // Zuschauer sehen die Einträge von Anfang an und können besser mittippen
  useEffect(() => {
    onDraft?.(detail(initial))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial])

  function move(index: number, by: -1 | 1) {
    const next = moveItem(items, index, by)
    setMoved(true)
    setItems(next)
    onDraft?.(detail(next))
  }
  function submit() {
    onChecked?.(scoreOrder(items).points, detail(items))
  }
  useAutoSubmit(deadline, !checked && moved, submit)

  const score = checked ? scoreOrder(items) : null
  const moves = items.length - (score?.correct ?? 0)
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
                      onClick={() => move(index, -1)}
                    >
                      <ArrowUp aria-hidden size={20} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`${item.label} nach unten`}
                      disabled={index === items.length - 1}
                      onClick={() => move(index, 1)}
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
          message={!moves ? 'Alles richtig' : (moves === 1 ? '1 Eintrag' : moves + ' Einträge') + ' falsch eingeordnet'}
          points={score.points}
          live={live} onNext={() => onDone(score.points)}
        />
      ) : (
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={() => {
              setChecked(true)
              submit()
            }}>
            Prüfen
          </button>
        </div>
      )}
    </section>
  )
}
