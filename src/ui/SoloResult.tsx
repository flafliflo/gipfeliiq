import { useState } from 'react'
import { shareText, sumPoints } from '../domain/solo'
import type { Gains } from '../domain/profile'
import { FinishEffects } from './Effects'
import { RoundGains } from './Profile'
import { ScoreFields } from './Result'
import { share } from './share'

interface Props {
  gains: Gains
  title: string
  scores: number[]
  day?: string
  solved?: number
  best?: number
  record: boolean
  onPractice?: () => void
  onAgain?: () => void
  onHome: () => void
}

export function SoloResult({ gains, title, scores, day, solved, best, record, onPractice, onAgain, onHome }: Props) {
  const [message, setMessage] = useState('')
  const points = sumPoints(scores) + ' Punkte'
  return (
    <main className="result">
      <FinishEffects round={day && 'daily-' + day} record={record}
        perfect={scores.length === 10 && scores.every((score) => score === 100)}
        badges={gains.badges.length} stations={gains.stations.length} />
      <p className="question-category">{title} {day?.split('-').reverse().join('.')}</p>
      <h1 className="result-score">
        {solved !== undefined ? `${solved} ${solved === 1 ? 'Frage' : 'Fragen'} gelöst` : points}
        {best === undefined && <span className="result-max"> von {scores.length * 100}</span>}
      </h1>
      {solved !== undefined && <p className="result-verdict">{points}</p>}
      {best !== undefined && <p className="result-best">{record ? 'Neuer Bestwert!' : 'Bestwert: ' + best}</p>}
      <ScoreFields scores={scores} />
      <RoundGains gains={gains} />
      <div className="result-actions">
        {day && (
          <button
            type="button"
            className="btn btn-glacier"
            onClick={async () => {
              const text = shareText(day, scores, window.location.href)
              setMessage(await share(text, navigator))
            }}
          >
            Ergebnis teilen
          </button>
        )}
        {onAgain && <button type="button" className="btn btn-gold" onClick={onAgain}>Nochmal spielen</button>}
        {onPractice && <button type="button" className={onAgain ? "btn btn-glacier" : "btn btn-gold"} onClick={onPractice}>Diese Fehler üben</button>}
        <button type="button" className="btn btn-ghost" onClick={onHome}>Zur Übersicht</button>
      </div>
      <p role="status">{message}</p>
    </main>
  )
}
