import { Heart, X } from 'lucide-react'
import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import type { Content } from '../App'
import { pickQuestions, resolveQuestion } from '../domain/pick'
import { createRng, seedFrom, type Rng } from '../domain/random'
import { BLITZ_MS, SIZE, deck, sum, swissDay, titles, tour, type Mode } from '../domain/solo'
import type { BestScoreStore } from '../storage/best-scores'
import type { SoloStore } from '../storage/solo'
import { QuestionView } from './QuestionView'
import { Result } from './Result'
import { SoloResult } from './SoloResult'
import { Timer } from './Timer'

export type Choice = { mode: Mode } | { mode: 'training'; categoryId: string }

interface Props {
  choice: Choice
  content: Content
  rng: Rng
  solo: SoloStore
  store: BestScoreStore
  now: () => number
  onAgain: () => void
  onCancel: () => void
}

export function SoloGame({ choice, content, rng, solo, store, now, onAgain, onCancel }: Props) {
  const { categories, maps } = content
  const { mode } = choice
  const endless = mode === 'blitz' || mode === 'survival'
  const [day] = useState(() => mode === 'daily' ? swissDay(now()) : undefined)
  const [scores, setScores] = useState(() => day ? solo.days()[day] ?? [] : [])
  const [index, setIndex] = useState(scores.length)
  const [questions, setQuestions] = useState(() => {
    if (choice.mode === 'training') return pickQuestions(categories, [choice.categoryId], SIZE, rng)
    if (day) return tour(categories, day)
    if (mode === 'practice') return solo.errors().slice(0, SIZE)
    return deck(categories, rng)
  })
  const [finished, setFinished] = useState(index >= questions.length)
  const [record, setRecord] = useState(false)
  const [deadline, setDeadline] = useState(() => now() + BLITZ_MS)
  const [paused, setPaused] = useState<number | null>(null)
  const checked = useRef(false)
  const questionRng = useMemo(() => day ? createRng(seedFrom(`tagestour:${day}:${index}`)) : rng, [day, index, rng])
  const title = choice.mode === 'training'
    ? categories.find(c => c.id === choice.categoryId)!.name : titles[choice.mode]
  const ref = questions[index % questions.length]
  const total = sum(scores)
  const displayed = mode === 'training' ? sum(scores.slice(0, index)) : total
  const solved = scores.filter(n => n >= 50).length
  const lives = 3 - (scores.length - solved)

  function finish(value: number) {
    if (choice.mode === 'training') setRecord(store.record(choice.categoryId, value))
    if (endless) setRecord(store.record(mode, value))
    setFinished(true)
  }

  function check(points: number) {
    if (checked.current) return
    checked.current = true
    const left = deadline - now()
    const expired = mode === 'blitz' && left <= 0
    const score = expired ? 0 : points
    if (!solo.answer(ref, score, day, index)) {
      onCancel()
      return
    }
    setScores([...scores, score])
    if (expired) finish(total)
    else if (mode === 'blitz') setPaused(left)
  }

  const expire = useEffectEvent(() => check(0))
  useEffect(() => {
    if (mode !== 'blitz' || finished || paused !== null) return
    let id: ReturnType<typeof setTimeout>
    function schedule() {
      const remaining = deadline - now()
      if (remaining <= 0) expire()
      else id = setTimeout(schedule, remaining)
    }
    schedule()
    return () => clearTimeout(id)
  }, [mode, finished, paused, deadline, now])

  function next() {
    if (!endless && index + 1 >= questions.length) return finish(total)
    if (mode === 'survival' && !lives) return finish(solved)
    if (endless && (index + 1) % questions.length === 0) setQuestions(deck(categories, rng))
    if (paused !== null) {
      setDeadline(now() + paused)
      setPaused(null)
    }
    checked.current = false
    setIndex(index + 1)
  }

  if (finished) {
    if (choice.mode === 'training') {
      return <Result title={title} total={total} max={questions.length * 100} isNewBest={record}
        best={store.get(choice.categoryId)} onAgain={onAgain} onHome={onCancel} />
    }
    return <SoloResult title={title} scores={scores} day={day} record={record}
      solved={mode === 'survival' ? solved : undefined} best={endless ? store.get(mode) : undefined}
      onAgain={endless ? onAgain : undefined} onHome={onCancel} />
  }

  return (
    <main className="game">
      <header className="game-bar">
        <button type="button" className="icon-btn" aria-label="Runde abbrechen" onClick={onCancel}>
          <X aria-hidden size={22} />
        </button>
        <div className="game-progress">
          <span className="game-mode">{title}</span>
          <span>Frage {index + 1}{!endless && ` von ${questions.length}`}</span>
          {!endless && <Trail count={questions.length} index={index} />}
          {mode === 'survival' && (
            <span className="solo-lives" role="status">
              <span className="sr-only">{lives < 3 && 'Leben verloren. '}Noch {lives} Leben</span>
              <span key={lives} className={lives < 3 ? 'life-lost' : ''}>
                {[0, 1, 2].map(i => <Heart key={i} size={18} aria-hidden fill={i < lives ? 'currentColor' : 'none'} />)}
              </span>
            </span>
          )}
        </div>
        <span className="game-score" aria-label={`${displayed} Punkte`}>{displayed}</span>
      </header>
      {mode === 'blitz' && <Timer key={index} deadline={deadline} total={BLITZ_MS / 1000} paused={paused} clock={now} />}
      <QuestionView key={index} resolved={resolveQuestion(categories, ref)!} rng={questionRng}
        maps={maps} onChecked={check} onDone={next} />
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
