import { useAutoSubmit } from './useAutoSubmit'
import { Check, X } from 'lucide-react'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { MatchQuestion } from '../content/types'
import { clearTarget, correctAnswer, createMatch, isComplete, place, scoreMatch, unplacedAnswers } from '../domain/matching'
import type { Rng } from '../domain/random'
import type { AnswerDetail } from '../domain/room'
import { photos } from '../content/photos'
import { CountryShape } from './CountryShape'
import { PhotoCredit } from './PhotoCredit'
import { Feedback } from './Feedback'

interface Props {
  question: MatchQuestion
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

const toDetail = (placements: Record<string, string | null>): AnswerDetail => ({
  kind: 'match',
  assignment: Object.fromEntries(Object.entries(placements).filter((e): e is [string, string] => Boolean(e[1]))),
})

export function MatchView({ question, rng, onDone, categoryName, live, deadline, onChecked, onDraft }: Props) {
  // Mischen nur einmal pro Frage
  const initial = useMemo(() => createMatch(question, rng), [question, rng])
  const [state, setState] = useState(initial)
  const [active, setActive] = useState<string | undefined>(initial.targets[0])
  const focusNext = useRef<HTMLButtonElement | null>(null)
  const checkButton = useRef<HTMLButtonElement>(null)
  const buttons = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    focusNext.current?.focus({ preventScroll: true })
    focusNext.current = null
  }, [state])
  const [checked, setChecked] = useState(false)
  const score = checked ? scoreMatch(question, state) : null

  function submit() {
    onChecked?.(scoreMatch(question, state).points, toDetail(state.placements))
  }
  useAutoSubmit(deadline, !checked && Object.values(state.placements).some(Boolean), submit)

  function update(next: typeof state) {
    setState(next)
    onDraft?.(toDetail(next.placements))
  }

  function drop(answer: string, target: string, keyboard = false) {
    if (!pool.includes(answer)) return
    const next = place(state, answer, target)
    const after = state.targets.indexOf(target) + 1
    const order = [...state.targets.slice(after), ...state.targets.slice(0, after)]
    setActive(order.find(t => !next.placements[t]))
    const chips = Array.from(buttons.current!.querySelectorAll('button'))
    const i = state.answers.indexOf(answer)
    if (keyboard || document.activeElement === chips[i]) {
      focusNext.current = isComplete(next) ? checkButton.current :
        [...chips.slice(i + 1), ...chips.slice(0, i)].find(b => !b.disabled) ?? null
    }
    update(next)
  }

  function onTarget(target: string) {
    setActive(target)
    if (state.placements[target]) update(clearTarget(state, target))
  }

  const pool = unplacedAnswers(state)

  return (
    <section className="question" aria-labelledby="q-title">
      <p className="question-category">{categoryName}</p>
      <h2 id="q-title" className="question-title">
        {question.prompt}
      </h2>

      <div className="match-layout">
        <div ref={buttons} className="match-pool" aria-label="Antworten">
          {state.answers.map((answer) => (
            <button
              key={answer}
              type="button"
              className="chip"
              aria-label={`Antwort ${answer}`}
              style={{ visibility: pool.includes(answer) ? undefined : 'hidden' }}
              aria-hidden={!pool.includes(answer)}
              disabled={checked || !pool.includes(answer)}
              draggable={!checked}
              onDragStart={(e) => e.dataTransfer.setData('text/plain', answer)}
              onClick={(e) => active && drop(answer, active, e.detail === 0)}
            >
              {answer}
            </button>
          ))}
        </div>

        <ul className="match-targets">
          {state.targets.map((target, i) => {
            const placed = state.placements[target]
            const ok = score?.results[target]
            // Bei Umriss-Fragen ist der Name die Lösung: vor dem Prüfen nur „Umriss 1“ usw.
            const isShape = question.pictures === 'country'
            const photo = question.pictures === 'photo' ? photos[target] : undefined
            const name = isShape ? `Umriss ${i + 1}` : photo ? `Foto ${i + 1}` : target
            return (
              <li key={target}>
                <button
                  type="button"
                  className={`target${question.pictures ? ` target-${question.pictures}` : ''}${placed ? ' is-filled' : ''}${active === target ? ' is-ready' : ''}${score ? (ok ? ' is-right' : ' is-wrong') : ''}`}
                  aria-pressed={active === target}
                  aria-label={placed ? `Ziel ${name}: ${placed}` : `Ziel ${name}, leer`}
                  disabled={checked}
                  onClick={() => onTarget(target)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    const answer = e.dataTransfer.getData('text/plain')
                    if (answer && !checked) drop(answer, target)
                  }}
                >
                  <span className="target-name">
                    {isShape ? (
                      <CountryShape country={target} label={name} />
                    ) : photo ? (
                      <img className="photo-img" src={photo.src} alt={name} loading="lazy" decoding="async" />
                    ) : (
                      target
                    )}
                  </span>
                  <span className="target-slot">
                    {placed ?? (active === target ? 'Antwort wählen' : '')}
                    {score && (ok ? <Check aria-hidden size={18} /> : <X aria-hidden size={18} />)}
                  </span>
                </button>
                {score && !ok && <p className="target-solution">richtig: {correctAnswer(question, target)}</p>}
                {score && ok && (isShape || photo) && <p className="target-solution is-right">{target}</p>}
                {photo && <PhotoCredit photo={photo} showSource={Boolean(score)} />}
              </li>
            )
          })}
        </ul>
      </div>

      {score ? (
        <Feedback message={`${score.correct} von 4 richtig`} points={score.points} live={live} onNext={() => onDone(score.points)} />
      ) : (
        <div className="actions">
          <button ref={checkButton} type="button" className="btn btn-primary" disabled={!isComplete(state)} onClick={() => {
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
