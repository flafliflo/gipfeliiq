import { Heart, X } from 'lucide-react'
import { useEffect } from 'react'
import type { QuestionRef } from '../domain/room'
import { BLITZ_MS, updateMistakes } from '../domain/solo'
import { SoundButton } from './Effects'
import { QuestionView } from './QuestionView'
import { Result } from './Result'
import { SoloResult } from './SoloResult'
import { Timer } from './Timer'
import { useSoloRound, type SoloProps } from './useSoloRound'

export function SoloGame(props: SoloProps) {
  const { choice, store, now, onAgain, onCancel } = props
  const {
    mode, endless, title, day, scores, index, questions, finished, record, deadline, paused,
    questionRng, maps, total, displayed, solved, lives, gains, check, next, current,
  } = useSoloRound(props)
  useEffect(() => { window.scrollTo(0, 0) }, [index, finished])

  if (finished) {
    const mistakes = scores.reduce<QuestionRef[]>((queue, points, i) =>
      updateMistakes(queue, questions[i], points, Infinity), [])
    const onPractice = mistakes.length ? () => props.onPractice(mistakes) : undefined
    if (choice.mode === 'training') {
      return (
        <Result
          scores={scores}
          onPractice={onPractice}
          gains={gains}
          title={title}
          total={total}
          max={questions.length * 100}
          isNewBest={record}
          best={store.get(choice.categoryId)}
          onAgain={onAgain}
          onHome={onCancel}
        />
      )
    }
    return (
      <SoloResult
        onPractice={onPractice}
        gains={gains}
        title={title}
        scores={scores}
        day={day}
        record={record}
        solved={mode === 'survival' ? solved : undefined}
        best={endless ? store.get(mode) : undefined}
        onAgain={endless ? onAgain : undefined}
        onHome={onCancel}
      />
    )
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
                {[0, 1, 2].map((i) => <Heart key={i} size={18} aria-hidden fill={i < lives ? 'currentColor' : 'none'} />)}
              </span>
            </span>
          )}
        </div>
        <span className="game-score" aria-label={`${displayed} Punkte`}>{displayed}</span>
        <SoundButton />
      </header>
      {mode === 'blitz' && <Timer deadline={deadline} total={BLITZ_MS / 1000} paused={paused} clock={now} />}
      <QuestionView key={index} resolved={current!} rng={questionRng}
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
