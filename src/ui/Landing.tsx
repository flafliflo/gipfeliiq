import { Fragment, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import type { CatalogEntry } from '../content/catalog'
import { CategoryIcon } from './CategoryIcon'
import { prefersReducedMotion, useInView, useReveal, useScrolled } from './landing/hooks'
import { Multiplayer } from './landing/Multiplayer'
import { Tour } from './landing/Tour'
import { PlayModes } from './landing/PlayModes'
import { SceneView, type Scene } from './landing/scenes'
import './landing.css'

interface Props {
  categories: CatalogEntry[]
  onStart: () => void
}

/** Startseite für neue Besucher: Titel, Live-Beispiel, Kategorien-Laufband, Zahlen. */
export function Landing({ categories, onStart }: Props) {
  const heroRef = useRef<HTMLElement>(null)
  const statsRef = useReveal<HTMLElement>()
  const finalRef = useReveal<HTMLElement>()
  const scrolled = useScrolled(8)
  const questions = categories.reduce((sum, c) => sum + c.questions, 0)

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
      <header className={`landing-top${scrolled ? ' is-scrolled' : ''}`}>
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
                {/* Maske: das Wort gleitet von unten herein, bleibt aber immer deckend (gut für LCP) */}
                <span className="landing-word">
                  <span className="landing-word-in" style={{ animationDelay: `${150 + i * 110}ms` }}>
                    {word}
                  </span>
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

      <section ref={statsRef} className="landing-stats" aria-label="In Zahlen">
        <Stat value={categories.length} label="Kategorien" />
        <Stat value={questions} label="Fragen" />
        <Stat value={4} label="Fragetypen" />
      </section>

      <PlayModes />

      <Tour />

      <Multiplayer />

      <section ref={finalRef} className="landing-final" aria-labelledby="final-title">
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

const SCENES: Scene[] = ['map', 'shape', 'emoji', 'order']
const SCENE_MS = 4200

/** Spielt selbständig kurze Beispiele der Fragetypen vor */
function DemoCard() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const [reduce] = useState(prefersReducedMotion)
  const running = inView && !reduce
  const [index, setIndex] = useState(0)
  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => setIndex((i) => (i + 1) % SCENES.length), SCENE_MS)
    return () => window.clearInterval(id)
  }, [running])
  const scene = SCENES[index]

  return (
    <div ref={ref} className="demo">
      <div className="demo-tabs" aria-hidden>
        {SCENES.map((s, i) => (
          <span key={s} className={(running || reduce) && i === index ? 'is-on' : undefined} />
        ))}
      </div>
      {/* key: bei jedem Wechsel starten die Animationen neu */}
      <div key={scene} className="demo-scene">
        <SceneView scene={scene} />
      </div>
    </div>
  )
}

/** Kategorien laufen endlos durch (zweite Kopie nur für die nahtlose Schleife) */
function Marquee({ categories }: { categories: CatalogEntry[] }) {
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
    const reduce = prefersReducedMotion()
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
