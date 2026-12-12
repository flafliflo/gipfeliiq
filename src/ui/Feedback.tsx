import { ArrowRight } from 'lucide-react'

interface Props {
  message: string
  points: number
  onNext: () => void
  /** Multiplayer: kein Weiter-Knopf, der Host steuert den Ablauf */
  live?: boolean
}

/** Rückmeldung nach dem Prüfen: Ergebnis + Weiter-Knopf. */
export function Feedback({ message, points, onNext, live }: Props) {
  return (
    <div className="feedback">
      <p role="status" className="feedback-text">
        <strong>{message}</strong>
        <span className="feedback-points">+{points} Punkte</span>
      </p>
      {live ? (
        <p className="feedback-wait">Warte auf die anderen …</p>
      ) : (
        <button type="button" className="btn btn-primary" onClick={onNext} autoFocus>
          Weiter
          <ArrowRight aria-hidden size={18} />
        </button>
      )}
    </div>
  )
}
