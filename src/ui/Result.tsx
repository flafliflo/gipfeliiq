import { RotateCcw } from 'lucide-react'
import type { Gains } from '../domain/profile'
import { FinishEffects } from './Effects'
import { RoundGains } from './Profile'

interface Props {
  gains?: Gains
  title: string
  scores: number[]
  onPractice?: () => void
  total: number
  max: number
  isNewBest: boolean
  best: number
  onAgain: () => void
  onHome: () => void
}

function verdict(ratio: number): string {
  if (ratio >= 0.9) return 'Gipfel erreicht. Besser geht’s kaum.'
  if (ratio >= 0.6) return 'Starke Tour. Der Gipfel ist in Sichtweite.'
  if (ratio >= 0.3) return 'Halbe Strecke. Noch eine Runde?'
  return 'Erst mal ein Gipfeli. Dann nochmals los.'
}

export function ScoreFields({ scores }: { scores: number[] }) {
  const correct = scores.filter(n => n === 100).length
  return (
    <div className="score-fields" role="img" aria-label={correct + ' von ' + scores.length + (scores.length === 1 ? ' Frage' : ' Fragen') + ' richtig'}>
      {scores.map((n, i) => <span key={i} className={n === 100 ? 'full' : n >= 50 ? 'partial' : undefined} />)}
    </div>
  )
}

export function Result({ scores, onPractice, gains, title, total, max, isNewBest, best, onAgain, onHome }: Props) {
  return (
    <main className="result">
      <FinishEffects record={isNewBest} perfect={max === 1000 && total === max}
        badges={gains?.badges.length} stations={gains?.stations.length} />
      <p className="question-category">{title}</p>
      <h1 className="result-score">
        {total} Punkte <span className="result-max">von {max}</span>
      </h1>
      <p className="result-verdict">{verdict(max ? total / max : 0)}</p>
      {isNewBest ? <p className="result-best is-new">Neuer Bestwert!</p> : <p className="result-best">Bestwert: {best}</p>}
      <ScoreFields scores={scores} />
      {gains && <RoundGains gains={gains} />}
      <div className="result-actions">
        <button type="button" className="btn btn-gold" onClick={onAgain} autoFocus>
          <RotateCcw aria-hidden size={18} />
          Nochmal spielen
        </button>
        {onPractice && <button type="button" className="btn btn-glacier" onClick={onPractice}>Diese Fehler üben</button>}
        <button type="button" className="btn btn-ghost" onClick={onHome}>
          Zur Übersicht
        </button>
      </div>
    </main>
  )
}
