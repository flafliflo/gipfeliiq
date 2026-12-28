import { CalendarDays, Heart, Repeat2, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ROUND_SIZE, streak, sumPoints, swissDay, SOLO_TITLES, type Mode } from '../domain/solo'
import type { SoloStore } from '../storage/solo'

interface Props {
  solo: SoloStore
  best: (id: string) => number
  play: (mode: Mode) => void
  now: () => number
}

export function SoloTiles({ solo, best, play, now }: Props) {
  const [today, setToday] = useState(() => swissDay(now()))
  useEffect(() => {
    const refresh = () => setToday(swissDay(now()))
    const id = setInterval(refresh, 1000)
    window.addEventListener('focus', refresh)
    return () => {
      clearInterval(id)
      window.removeEventListener('focus', refresh)
    }
  }, [now])
  const days = solo.days()
  const scores = days[today] ?? []
  const series = streak(days, today)
  const count = solo.errors().length
  const solved = best('survival')
  const blitzPoints = best('blitz')
  const status = scores.length === ROUND_SIZE ? `Heute: ${sumPoints(scores)} Punkte`
    : scores.length ? `Weiter bei Frage ${scores.length + 1}` : 'Heute offen'
  const tiles = [
    ['daily', CalendarDays, 'Heute 10 Fragen für alle.', status],
    ['survival', Heart, '3 Leben, ab 50 Punkten sicher.', solved ? `Bestwert: ${solved} gelöst` : 'Noch kein Bestwert'],
    ['blitz', Zap, 'Sammle in 90 Sekunden Punkte.', blitzPoints ? `Bestwert: ${blitzPoints} Punkte` : 'Noch kein Bestwert'],
    ['practice', Repeat2, count ? 'Wiederhole bis zu 10 Fragen.' : 'Du hast keine offenen Fehler.',
      count + (count === 1 ? ' offene Frage' : ' offene Fragen')],
  ] as const
  return (
    <section className="train" aria-labelledby="solo-title">
      <h2 className="section-title" id="solo-title">Allein spielen</h2>
      <div className="solo-grid">
        {tiles.map(([mode, Icon, hint, state]) => (
          <button type="button" key={mode} className="solo-tile" disabled={mode === 'practice' && !count} onClick={() => play(mode)}>
            <Icon aria-hidden size={22} />
            <strong>{SOLO_TITLES[mode]}</strong>
            <span>{hint}</span>
            <span>{state}</span>
            {mode === 'daily' && series > 0 && (
              <small>Serie: {series} {series === 1 ? 'Tag' : 'Tage'}</small>
            )}
          </button>
        ))}
      </div>
    </section>
  )
}
