import { useEffect, useState } from 'react'

/** Verbleibende Zeit bis zur Frist, als Balken und Sekunden. */
export function Timer({ deadline, total, paused = null, clock = Date.now }: {
  deadline: number; total: number; paused?: number | null; clock?: () => number
}) {
  const [now, setNow] = useState(() => clock())
  useEffect(() => {
    if (paused !== null) return
    const id = setInterval(() => setNow(clock()), 250)
    return () => clearInterval(id)
  }, [paused, clock])
  const remaining = paused ?? (deadline - now)
  const left = Math.max(0, Math.ceil(remaining / 1000))
  const share = Math.max(0, Math.min(1, remaining / (total * 1000)))
  return (
    <div className={`timer${left <= 5 ? ' is-urgent' : ''}`} role="timer" aria-label={`Noch ${left} Sekunden`}>
      <span className="timer-bar" style={{ transform: `scaleX(${share})` }} />
      <span className="timer-text">{left} s</span>
    </div>
  )
}
