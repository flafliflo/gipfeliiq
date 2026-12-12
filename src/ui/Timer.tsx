import { useEffect, useState } from 'react'

/** Verbleibende Zeit bis zur Frist, als Balken und Sekunden. */
export function Timer({ deadline, total }: { deadline: number; total: number }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [])
  const left = Math.max(0, Math.ceil((deadline - now) / 1000))
  const share = Math.max(0, Math.min(1, (deadline - now) / (total * 1000)))
  return (
    <div className={`timer${left <= 5 ? ' is-urgent' : ''}`} role="timer" aria-label={`Noch ${left} Sekunden`}>
      <span className="timer-bar" style={{ transform: `scaleX(${share})` }} />
      <span className="timer-text">{left} s</span>
    </div>
  )
}
