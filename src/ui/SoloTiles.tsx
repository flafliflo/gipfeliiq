import { CalendarDays, Heart, Repeat2, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SIZE, streak, sum, swissDay, titles, type Mode } from '../domain/solo'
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
  const status = scores.length === SIZE ? `Heute: ${sum(scores)} Punkte`
    : scores.length ? `Weiter bei Frage ${scores.length + 1}` : 'Heute offen'
  const tiles = [
    ['daily', CalendarDays, 'Heute 10 Fragen für alle.', status],
    ['survival', Heart, '3 Leben, ab 50 Punkten sicher.', `Bestwert: ${best('survival')} gelöst`],
    ['blitz', Zap, 'Sammle in 90 Sekunden Punkte.', `Bestwert: ${best('blitz')} Punkte`],
    ['practice', Repeat2, count ? 'Wiederhole bis zu 10 Fragen.' : 'Du hast keine offenen Fehler.',
      count + (count === 1 ? ' offene Frage' : ' offene Fragen')],
  ] as const
  return (
    <section className="train" aria-labelledby="solo-title">
      <h2 className="section-title" id="solo-title">Allein spielen</h2>
      <div className="solo-grid">
        {tiles.map(([mode, Icon, hint, state]) => (
          <button key={mode} className="solo-tile" disabled={mode === 'practice' && !count} onClick={() => play(mode)}>
            <Icon aria-hidden size={22} />
            <strong>{titles[mode]}</strong>
            <span>{hint}</span>
            <span>{state}{mode === 'daily' && series > 0 && ` · Serie: ${series} ${series === 1 ? 'Tag' : 'Tage'}`}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
