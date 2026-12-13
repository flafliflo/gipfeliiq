import { Check, Share2, Trophy, Users } from 'lucide-react'
import { Fragment, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { createGameMaps } from '../content/maps'
import { questionCount, type Category } from '../content/types'
import { distanceKm, pointsForDistance } from '../domain/geo'
import { CategoryIcon } from './CategoryIcon'
import { CountryShape } from './CountryShape'
import { mapGeometry } from './map-geometry'
import './landing.css'

interface Props {
  categories: Category[]
  onStart: () => void
}

/** Startseite für neue Besucher: Titel, Live-Beispiel, Kategorien-Laufband, Zahlen. */
export function Landing({ categories, onStart }: Props) {
  const heroRef = useRef<HTMLElement>(null)
  const questions = categories.reduce((sum, c) => sum + questionCount(c), 0)

  // Leichte Tiefenwirkung: Bergschichten folgen der Maus ein wenig
  function onPointerMove(e: PointerEvent<HTMLElement>) {
    const el = heroRef.current
    if (!el || e.pointerType !== 'mouse') return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--px', ((e.clientX - rect.left) / rect.width - 0.5).toFixed(3))
    el.style.setProperty('--py', ((e.clientY - rect.top) / rect.height - 0.5).toFixed(3))
  }

  return (
    <div className="landing">
      <header className="landing-top">
        <span className="logo logo-small">
          gipfeli<span className="logo-iq">IQ</span>
        </span>
        <button type="button" className="btn btn-ghost" onClick={onStart}>
          Anmelden
        </button>
      </header>

      <section className="landing-hero" ref={heroRef} onPointerMove={onPointerMove} aria-labelledby="landing-title">
        <Sky />
        <div className="landing-hero-text">
          <h1 id="landing-title" className="landing-title">
            {['Wer', 'weiss', 'mehr?'].map((word, i) => (
              <Fragment key={word}>
                <span className="landing-word" style={{ animationDelay: `${150 + i * 110}ms` }}>
                  {word}
                </span>{' '}
              </Fragment>
            ))}
          </h1>
          <p className="landing-lead">Schweiz und Welt. Allein trainieren oder live gegen deine Freunde.</p>
          <div className="landing-cta">
            <button type="button" className="btn btn-gold btn-large" onClick={onStart}>
              Jetzt spielen
            </button>
            <button type="button" className="btn btn-ghost btn-large" onClick={onStart}>
              Raum beitreten
            </button>
          </div>
        </div>
        <DemoCard />
        <Ridge />
      </section>

      <section className="landing-band" aria-label="Kategorien">
        <Marquee categories={categories} />
      </section>

      <section className="landing-stats" aria-label="In Zahlen">
        <Stat value={categories.length} label="Kategorien" />
        <Stat value={questions} label="Fragen" />
        <Stat value={4} label="Fragetypen" />
      </section>

      <section className="landing-steps" aria-labelledby="steps-title">
        <h2 id="steps-title" className="landing-h2">
          Mit Freunden in drei Schritten
        </h2>
        <ol className="steps">
          <li>
            <Users aria-hidden size={26} />
            <strong>Raum erstellen</strong>
            <span>Kategorien und Spielart wählen.</span>
          </li>
          <li>
            <Share2 aria-hidden size={26} />
            <strong>Code teilen</strong>
            <span>4 Buchstaben oder ein Link.</span>
          </li>
          <li>
            <Trophy aria-hidden size={26} />
            <strong>Zusammen rätseln</strong>
            <span>Live-Rangliste und Podest.</span>
          </li>
        </ol>
      </section>

      <section className="landing-final" aria-labelledby="final-title">
        <h2 id="final-title" className="landing-h2">
          Bereit für den Gipfel?
        </h2>
        <button type="button" className="btn btn-gold btn-large" onClick={onStart}>
          Jetzt spielen
        </button>
      </section>

      <footer className="landing-foot">Karten von Natural Earth, Fotos von Wikimedia Commons.</footer>
    </div>
  )
}

/** Sterne, die leise funkeln (feste Positionen, damit nichts springt) */
function Sky() {
  const stars = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        x: (i * 37.3) % 100,
        y: (i * 23.7) % 55,
        r: i % 5 === 0 ? 1.6 : 1,
        delay: (i * 0.37) % 4,
      })),
    [],
  )
  return (
    <svg className="landing-sky" aria-hidden preserveAspectRatio="none" viewBox="0 0 100 100">
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.18} style={{ animationDelay: `${s.delay}s` }} />
      ))}
    </svg>
  )
}

/** Drei Bergschichten und die Gipfeli-Sonne, die hinter dem höchsten Gipfel aufgeht */
function Ridge() {
  return (
    <svg className="landing-ridge" aria-hidden viewBox="0 0 1440 360" preserveAspectRatio="xMidYMax slice">
      <circle className="ridge-sun" cx="720" cy="92" r="54" />
      <path
        className="ridge ridge-back"
        d="M0 360V250L140 180L230 215L340 130L430 175L560 95L640 140L720 50L800 130L900 90L1010 160L1120 110L1240 175L1340 140L1440 200V360Z"
      />
      <path className="ridge-snow" d="M720 50L695 79L710 74L721 86L734 72L746 80Z" />
      <path className="ridge ridge-mid" d="M0 360V280l160-56 140 40 170-78 150 64 180-70 170 60 190-56 150 42 130-36v150z" />
      <path className="ridge ridge-front" d="M0 360v-44l180-36 160 30 200-44 170 40 210-40 180 34 170-26 170 34v52z" />
    </svg>
  )
}

const SCENES = ['map', 'shape', 'emoji', 'order'] as const
type Scene = (typeof SCENES)[number]
const SCENE_MS = 4200

/** Spielt selbständig kurze Beispiele der Fragetypen vor */
function DemoCard() {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => setIndex((i) => (i + 1) % SCENES.length), SCENE_MS)
    return () => window.clearInterval(id)
  }, [])
  const scene = SCENES[index]

  return (
    <div className="demo">
      <div className="demo-tabs" aria-hidden>
        {SCENES.map((s, i) => (
          <span key={s} className={i === index ? 'is-on' : undefined} />
        ))}
      </div>
      {/* key: bei jedem Wechsel starten die Animationen neu */}
      <div key={scene} className="demo-scene">
        <SceneView scene={scene} />
      </div>
    </div>
  )
}

function SceneView({ scene }: { scene: Scene }) {
  if (scene === 'map') return <MapScene />
  if (scene === 'shape') {
    return (
      <div className="scene" role="img" aria-label="Beispiel: Welches Land ist das? Italien, richtig.">
        <p className="scene-q">Welches Land ist das?</p>
        <div className="scene-shape">
          <CountryShape country="Italien" label="Umriss" size={130} />
        </div>
        <div className="scene-chips">
          <span className="demo-chip">Spanien</span>
          <span className="demo-chip is-pick">
            Italien <Check aria-hidden size={16} />
          </span>
          <span className="demo-chip">Griechenland</span>
        </div>
      </div>
    )
  }
  if (scene === 'emoji') {
    return (
      <div className="scene" role="img" aria-label="Beispiel: Emoji-Rätsel Käse und Caquelon ist Fondue, richtig.">
        <p className="scene-q">Welche Spezialität?</p>
        <p className="scene-emoji">🧀🫕</p>
        <div className="scene-chips">
          <span className="demo-chip">Raclette</span>
          <span className="demo-chip is-pick">
            Fondue <Check aria-hidden size={16} />
          </span>
          <span className="demo-chip">Rösti</span>
        </div>
      </div>
    )
  }
  const peaks = [
    { name: 'Rigi', m: 1798 },
    { name: 'Pilatus', m: 2128 },
    { name: 'Säntis', m: 2502 },
    { name: 'Eiger', m: 3967 },
  ]
  return (
    <div className="scene" role="img" aria-label="Beispiel: Berge nach Höhe sortieren: Rigi, Pilatus, Säntis, Eiger.">
      <p className="scene-q">Sortiere nach Höhe</p>
      <ol className="scene-order">
        {peaks.map((p, i) => (
          <li key={p.name} style={{ ['--h' as string]: p.m / 3967, animationDelay: `${300 + i * 140}ms` }}>
            <span>{p.name}</span>
            <span className="scene-bar" />
            <span className="scene-m">{p.m} m</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

const BERN = { lat: 46.948, lon: 7.447 }
const TIP = { lat: 47.02, lon: 7.25 }

function MapScene() {
  const geo = useMemo(() => mapGeometry(createGameMaps().switzerland), [])
  const target = geo.projection.toXY(BERN)
  const tip = geo.projection.toXY(TIP)
  const km = Math.round(distanceKm(TIP, BERN))
  const points = pointsForDistance(km, 150)
  return (
    <div className="scene" role="img" aria-label={`Beispiel: Wo liegt Bern? Tipp ${km} km daneben, ${points} Punkte.`}>
      <p className="scene-q">Wo liegt «Bern»?</p>
      <svg className="scene-map" viewBox={`0 0 ${geo.projection.width} ${geo.projection.height.toFixed(0)}`}>
        <path d={geo.land} className="scene-land" />
        {geo.lakes.map((l) => (
          <path key={l.name} d={l.d} className="scene-lake" />
        ))}
        <line x1={tip.x} y1={tip.y} x2={target.x} y2={target.y} className="scene-line" />
        <circle cx={target.x} cy={target.y} r={22} className="scene-target" />
        <g className="scene-pin" style={{ transformOrigin: `${tip.x}px ${tip.y}px` }}>
          <circle cx={tip.x} cy={tip.y} r={20} />
        </g>
      </svg>
      <p className="scene-score">
        {km} km daneben <strong>+{points}</strong>
      </p>
    </div>
  )
}

/** Kategorien laufen endlos durch (zweite Kopie nur für die nahtlose Schleife) */
function Marquee({ categories }: { categories: Category[] }) {
  const half = Math.ceil(categories.length / 2)
  const rows = [categories.slice(0, half), categories.slice(half)]
  return (
    <div className="marquee">
      <ul className="sr-only" aria-label="Alle Kategorien">
        {categories.map((c) => (
          <li key={c.id}>{c.name}</li>
        ))}
      </ul>
      {rows.map((row, r) => (
        <div key={r} className={`marquee-row${r === 1 ? ' is-reverse' : ''}`} aria-hidden>
          <div className="marquee-track">
            {[...row, ...row].map((c, i) => (
              <span key={`${c.id}-${i}`} className={`marquee-item${i >= row.length ? ' is-copy' : ''}`}>
                <CategoryIcon name={c.icon} size={18} />
                {c.name}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

/** Zahl zählt hoch, sobald sie sichtbar wird */
function Stat({ value, label }: { value: number; label: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const [shown, setShown] = useState(() => (typeof IntersectionObserver === 'undefined' ? value : 0))

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      if (reduce) {
        setShown(value)
        return
      }
      const start = performance.now()
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 1200)
        setShown(Math.round(value * (1 - Math.pow(1 - t, 3))))
        if (t < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    })
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [value])

  return (
    <p ref={ref} className="stat">
      <span className="stat-value" aria-hidden>
        {shown.toLocaleString('de-CH')}
      </span>
      <span className="sr-only">{value} </span>
      <span className="stat-label">{label}</span>
    </p>
  )
}
