import { RotateCcw } from 'lucide-react'
import type { ModeInfo } from './modes'

interface Props {
  mode: ModeInfo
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

export function Result({ mode, total, max, isNewBest, best, onAgain, onHome }: Props) {
  return (
    <main className="result">
      <p className="question-category">{mode.name}</p>
      <h1 className="result-score">
        {total} Punkte <span className="result-max">von {max}</span>
      </h1>
      <p className="result-verdict">{verdict(max ? total / max : 0)}</p>
      {isNewBest ? <p className="result-best is-new">Neuer Bestwert!</p> : <p className="result-best">Bestwert: {best}</p>}
      <div className="result-actions">
        <button type="button" className="btn btn-primary" onClick={onAgain} autoFocus>
          <RotateCcw aria-hidden size={18} />
          Nochmal spielen
        </button>
        <button type="button" className="btn" onClick={onHome}>
          Zur Übersicht
        </button>
      </div>
    </main>
  )
}
