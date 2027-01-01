import { useEffect, useState, type ReactNode } from 'react'
import { Timer, Eye, Drama, Trophy, MessagesSquare, Dices, Heart, CloudRain } from 'lucide-react'
import { awards, type Award } from '../domain/awards'
import { ranking, teamScores, type RoomState } from '../domain/room'
import { Avatar } from './Avatar'
import { prefersReducedMotion } from './landing/hooks'

const icons = {
  fastest: Timer, closest: Eye, fooled: Drama, stakeWon: Trophy,
  picked: MessagesSquare, stakeLost: Dices, fellFor: Heart, missed: CloudRain,
}

function AwardCard({ award }: { award: Award }) {
  const Icon = icons[award.id]
  return <article className="award-card">
    <h2><Icon aria-hidden />{award.title}</h2>
    <strong><Avatar player={award.player} size="1.5em" />{award.player.name}</strong>
    <p>{award.text}</p>
  </article>
}

function seen(key: string) {
  try {
    return !!key && sessionStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

// Zeitpunkt der Namensanzeige je Rang, vom ersten Platz aus gelesen.
const revealTimes = [[], [0], [2600, 700], [4200, 2000, 700]]
/** So lange vorher wächst der Sockel; beim ersten Platz länger, das macht es spannend. */
const rise = (rank: number) => rank === 0 ? 1100 : 400
const CARD_MS = 2200

type Props = {
  state: RoomState
  tv?: boolean
  effects?: ReactNode
  teams?: ReactNode
  children: ReactNode
}

export function Podium({ state, tv, effects, teams, children }: Props) {
  const sorted = ranking(state)
  const podium = sorted.slice(0, 3)
  const [cards] = useState(() => awards(sorted))
  const key = state.roundId ? 'gipfeliiq.podium.' + state.roundId : ''
  const [replay] = useState(() => seen(key))
  const [instant, setInstant] = useState(() => replay || prefersReducedMotion())
  const [elapsed, setElapsed] = useState(0)
  const reveals = revealTimes[podium.length]
  const winnerAt = reveals[0] ?? 0
  const firstCard = winnerAt + 2000
  const end = firstCard + cards.length * CARD_MS

  useEffect(() => {
    try {
      if (key) sessionStorage.setItem(key, '1')
    } catch {
      // Auch ohne Tab-Speicher läuft die Feier.
    }
    if (instant) return
    const times = [...reveals.flatMap((at, i) => [at - rise(i), at]),
      ...cards.map((_, i) => firstCard + i * CARD_MS), end]
    const timers = times.filter(t => t > 0).map(t => setTimeout(() => setElapsed(t), t))
    return () => timers.forEach(clearTimeout)
  }, [instant, key, reveals, cards, firstCard, end])

  const time = instant ? Infinity : elapsed
  const won = time >= winnerAt
  const done = time >= end
  const visible = time >= firstCard ? cards.slice(0, 1 + Math.floor((time - firstCard) / CARD_MS)) : []
  const place = reveals.findIndex(at => time >= at) + 1
  const [first, second] = teamScores(state)
  const winners = first === second ? 'Beide Teams' : first > second ? 'Die Steinböcke' : 'Die Murmeltiere'
  const title = state.settings.teams ? winners + ' stehen auf dem Gipfel!' :
    podium[0] ? podium[0].name + ' steht auf dem Gipfel!' : 'Fertig!'

  return <>
    {won && !replay && effects}
    <h1 id="finish-title" className="hero-title">{won ? title : 'Und auf dem Gipfel steht …'}</h1>
    {won && teams}
    <span aria-live="polite" className="sr-only">
      {!instant && podium[place - 1] && `Platz ${place}: ${podium[place - 1].name}`}
    </span>
    {!tv && !done && <button type="button" className="btn btn-ghost podium-skip"
      onClick={() => setInstant(true)}>Überspringen</button>}
    <div className={`ceremony${instant ? '' : ' playing'}${visible.length || done ? ' results' : ''}`}>
      <ol className={tv ? 'podium tv-podium' : 'podium'} aria-label="Podest">
        {podium.map((p, i) => {
          const at = reveals[i]
          if (time < at - rise(i)) return null
          return <li key={p.id} value={i + 1} className={`podium-step podium-${i + 1}`}>
            {time >= at && <>
              <Avatar player={p} size={tv ? '8vh' : i === 0 ? 64 : 48} />
              <span className="podium-name">{p.name}</span>
              <span className="podium-score">{p.score}</span>
            </>}
            <span className="podium-block" aria-hidden>{i + 1}</span>
          </li>
        })}
      </ol>
      {!!visible.length && <div className={cards.length > 2 ? 'award-grid' : 'award-grid is-few'}>
        {visible.map(card => <AwardCard key={card.id} award={card} />)}
      </div>}
      {tv && done && children}
    </div>
    {!tv && done && children}
  </>
}
