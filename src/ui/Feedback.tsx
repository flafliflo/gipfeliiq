import { ArrowRight } from 'lucide-react'

interface Props {
  message: string
  points: number
  onNext: () => void
}

/** Rückmeldung nach dem Prüfen: Ergebnis + Weiter-Knopf. */
export function Feedback({ message, points, onNext }: Props) {
  return (
    <div className="feedback">
      <p role="status" className="feedback-text">
        <strong>{message}</strong>
        <span className="feedback-points">+{points} Punkte</span>
      </p>
      <button type="button" className="btn btn-primary" onClick={onNext} autoFocus>
        Weiter
        <ArrowRight aria-hidden size={18} />
      </button>
    </div>
  )
}
