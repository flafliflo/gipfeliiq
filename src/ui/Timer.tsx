import { useEffect, useRef, useState } from 'react'
import { useSound } from './useSound'

/** Verbleibende Zeit bis zur Frist, als Balken und Sekunden. */
export function Timer({ deadline, total, paused = null, clock = Date.now, canAnswer = true }: {
  canAnswer?: boolean
  deadline: number; total: number; paused?: number | null; clock?: () => number
}) {
  const [time, setTime] = useState(() => ({ deadline, now: clock() }))
  // Nach der Blitz-Pause gilt eine neue Frist, aber dieselbe letzte Tick-Sekunde.
  if (time.deadline !== deadline) setTime({ deadline, now: clock() })
  useEffect(() => {
    if (paused !== null) return
    const id = setInterval(() => setTime({ deadline, now: clock() }), 250)
    return () => clearInterval(id)
  }, [paused, clock, deadline])
  const remaining = paused ?? (deadline - time.now)
  const left = Math.max(0, Math.ceil(remaining / 1000))
  const play = useSound()
  const lastTick = useRef<number | null>(null)
  useEffect(() => {
    if (!canAnswer || paused !== null || lastTick.current === left) return
    lastTick.current = left
    play({ seconds: left })
  }, [canAnswer, paused, left, play])
  const share = Math.max(0, Math.min(1, remaining / (total * 1000)))
  return (
    <div className={`timer${left <= 5 ? ' is-urgent' : ''}`} role="timer" aria-label={`Noch ${left} Sekunden`}>
      <span className="timer-bar" style={{ transform: `scaleX(${share})` }} />
      <span className="timer-text">{left} s</span>
    </div>
  )
}
