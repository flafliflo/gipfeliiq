import { useState } from 'react'
import { shareText, sum } from '../domain/solo'

import { share } from './share'

interface Props {
  title: string
  scores: number[]
  day?: string
  solved?: number
  best?: number
  record: boolean
  onAgain?: () => void
  onHome: () => void
}

export function SoloResult({ title, scores, day, solved, best, record, onAgain, onHome }: Props) {
  const [message, setMessage] = useState('')
  const points = sum(scores) + ' Punkte'
  return (
    <main className="result">
      <p className="question-category">{title} {day?.split('-').reverse().join('.')}</p>
      <h1 className="result-score">
        {solved !== undefined ? `${solved} ${solved === 1 ? 'Frage' : 'Fragen'} gelöst` : points}
        {best === undefined && <span className="result-max"> von {scores.length * 100}</span>}
      </h1>
      {solved !== undefined && <p className="result-verdict">{points}</p>}
      {best !== undefined && <p className="result-best">{record ? 'Neuer Bestwert!' : 'Bestwert: ' + best}</p>}
      <div className="result-actions">
        {day && <button className="btn btn-glacier" onClick={async () =>
          setMessage(await share(shareText(day, scores, window.location.href), navigator))
        }>Ergebnis teilen</button>}
        {onAgain && <button className="btn btn-gold" onClick={onAgain}>Nochmal spielen</button>}
        <button className="btn btn-ghost" onClick={onHome}>Zur Übersicht</button>
      </div>
      <p role="status">{message}</p>
    </main>
  )
}
