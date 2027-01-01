import { Check, Share2, Trophy, Users, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { RoomFeatures } from './Tour'
import { Segmented } from '../Segmented'
import { prefersReducedMotion, useInView, useReveal } from './hooks'

type PlayStyle = 'together' | 'turns'

const STYLES = [
  { value: 'together', label: 'Alle gleichzeitig' },
  { value: 'turns', label: 'Abwechselnd' },
] as const

// Erfundene Spielerinnen und Spieler für die Vorschau
const PLAYERS = [
  { name: 'Lea', color: 'var(--player-rose)' },
  { name: 'Noah', color: 'var(--player-glacier)' },
  { name: 'Mia', color: 'var(--player-lime)' },
]

/** Takt und Länge einer Runde der Vorschau */
const LOOP = {
  together: { ms: 900, steps: 9, still: 6 },
  turns: { ms: 650, steps: 15, still: 4 },
} as const

/** Mit Freunden: drei Schritte und eine Vorschau der beiden Spielarten */
export function Multiplayer() {
  const sectionRef = useReveal<HTMLElement>()
  const id = useId()
  const [style, setStyle] = useState<PlayStyle>('together')

  return (
    <section ref={sectionRef} className="landing-friends" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="landing-h2">
        Mit Freunden in drei Schritten
      </h2>
      <ol className="steps" aria-label="Drei Schritte">
        <li>
          <span className="step-no" aria-hidden>
            1
          </span>
          <Users aria-hidden size={22} />
          <strong>Raum erstellen</strong>
          <span>Kategorien und Spielart wählen.</span>
        </li>
        <li>
          <span className="step-no" aria-hidden>
            2
          </span>
          <Share2 aria-hidden size={22} />
          <strong>Code teilen</strong>
          <span>QR-Code, Link oder 4 Buchstaben.</span>
        </li>
        <li>
          <span className="step-no" aria-hidden>
            3
          </span>
          <Trophy aria-hidden size={22} />
          <strong>Zusammen rätseln</strong>
          <span>Live-Rangliste und Podest.</span>
        </li>
      </ol>

      <div className="mp">
        <div className="mp-head">
          <div className="mp-toggle">
            <Segmented label="Spielart" hideLabel options={STYLES} value={style} onChange={setStyle} />
          </div>
          <p className="mp-caption" aria-live="polite">
            {style === 'together'
              ? 'Alle antworten gleichzeitig. Danach siehst du jede Antwort.'
              : 'Einer ist dran, die anderen schauen zu und tippen mit.'}
          </p>
        </div>
        {/* key: beim Wechsel beginnt die Vorschau von vorne */}
        <Showcase key={style} style={style} />
      </div>
      <RoomFeatures />
    </section>
  )
}

/** Läuft in einer sanften Schleife, pausiert ausserhalb des Bildes; bei reduzierter Bewegung ein Standbild */
function Showcase({ style }: { style: PlayStyle }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const [reduce] = useState(prefersReducedMotion)
  const [step, setStep] = useState(0)
  const loop = LOOP[style]

  useEffect(() => {
    if (reduce || !inView) return
    const timer = window.setInterval(() => setStep((s) => (s + 1) % loop.steps), loop.ms)
    return () => window.clearInterval(timer)
  }, [reduce, inView, loop])

  const shown = reduce ? loop.still : step
  return (
    <div ref={ref} className={`mp-stage is-${style}`} aria-hidden>
      <span className="mp-progress">{`Frage ${style === 'turns' ? Math.floor(shown / 5) + 1 : 1} von 10`}</span>
      {style === 'together' ? <Together step={shown} /> : <Turns step={shown} />}
    </div>
  )
}

const TOGETHER = {
  question: 'Hauptstadt von Kanada?',
  answers: [
    { text: 'Ottawa', right: true, gain: 400 },
    { text: 'Toronto', right: false, gain: 0 },
    { text: 'Ottawa', right: true, gain: 350 },
  ],
  before: [1100, 1200, 900],
}

/** Alle gleichzeitig: Antworten ploppen auf, dann ordnet sich die Rangliste neu */
function Together({ step }: { step: number }) {
  const revealed = step >= 4
  const scores = PLAYERS.map((_, i) => TOGETHER.before[i] + (step >= 5 ? TOGETHER.answers[i].gain : 0))
  const order = PLAYERS.map((_, i) => i).sort((a, b) => scores[b] - scores[a])

  return (
    <>
      <div className="mp-phones">
        {PLAYERS.map((p, i) => {
          const a = TOGETHER.answers[i]
          return (
            <div key={p.name} className="mp-phone">
              <PhoneHead name={p.name} color={p.color} />
              <p className="mp-q">{TOGETHER.question}</p>
              <span
                className={`mp-answer${step > i ? ' is-in' : ''}${revealed ? (a.right ? ' is-right' : ' is-wrong') : ''}`}
              >
                {a.text}
                {revealed && (a.right ? <Check size={12} /> : <X size={12} />)}
              </span>
            </div>
          )
        })}
      </div>
      <ol className="mp-board">
        {PLAYERS.map((p, i) => (
          <li key={p.name} style={{ ['--rank' as string]: order.indexOf(i) }}>
            <span className="mp-rank">{order.indexOf(i) + 1}.</span>
            <span className="mp-dot" style={{ background: p.color }} />
            <span className="mp-name">{p.name}</span>
            <span className="mp-score">{scores[i].toLocaleString('de-CH')}</span>
          </li>
        ))}
      </ol>
    </>
  )
}

const TURNS = [
  { q: 'Hauptort von Uri?', a: 'Altdorf' },
  { q: 'Fluss durch Basel?', a: 'Rhein' },
  { q: 'Hauptort vom Wallis?', a: 'Sitten' },
]

/** Abwechselnd: das Abzeichen wandert weiter, die anderen sehen die Antwort live entstehen */
function Turns({ step }: { step: number }) {
  const turn = Math.floor(step / 5) % PLAYERS.length
  const phase = step % 5
  const { q, a } = TURNS[turn]
  const typed = a.slice(0, Math.ceil((a.length * Math.min(phase, 3)) / 3))
  const done = phase >= 4
  const active = PLAYERS[turn].name

  return (
    <div className="mp-phones">
      <span className="mp-badge" style={{ transform: `translateX(${turn * 100}%)` }}>
        <span>Du bist dran</span>
      </span>
      {PLAYERS.map((p, i) => (
        <div key={p.name} className={`mp-phone${i === turn ? ' is-active' : ''}`}>
          <PhoneHead name={p.name} color={p.color} />
          <p className="mp-q">{q}</p>
          {i !== turn && <p className="mp-watch">{active} ist dran</p>}
          <span className={`mp-live${done ? ' is-right' : ''}`}>
            {typed}
            {done ? <Check size={12} /> : <span className="mp-caret" />}
          </span>
        </div>
      ))}
    </div>
  )
}

function PhoneHead({ name, color }: { name: string; color: string }) {
  return (
    <span className="mp-who">
      <span className="mp-dot" style={{ background: color }} />
      {name}
    </span>
  )
}
