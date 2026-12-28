import { useCallback, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useReveal } from './hooks'
import { SceneView, type Scene } from './scenes'

const MODES: { id: string; label: string; text: string; scene: Scene }[] = [
  { id: 'match', label: 'Zuordnen', text: 'Ordne Namen, Bilder und Zahlen dem richtigen Feld zu.', scene: 'match' },
  { id: 'map', label: 'Karte', text: 'Setz die Nadel. Je näher, desto mehr Punkte.', scene: 'map' },
  { id: 'order', label: 'Reihenfolge', text: 'Sortiere nach Grösse, Höhe oder Jahr.', scene: 'order' },
  { id: 'pictures', label: 'Bilder', text: 'Erkenne Umrisse, Emoji-Rätsel und Fotos.', scene: 'shape' },
]

/** Spielarten als Reiter: Klick oder Pfeiltasten wechseln das Live-Beispiel. */
export function PlayModes() {
  const sectionRef = useReveal<HTMLElement>()
  const [index, setIndex] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const [bar, setBar] = useState({ x: 0, w: 0 })
  const id = useId()
  const tabId = (i: number) => `${id}-tab-${i}`
  const panelId = `${id}-panel`
  const mode = MODES[index]

  // Markierung unter dem gewählten Reiter: Position und Breite messen (auch nach Schrift-Laden)
  const currentIndex = useRef(index)
  const lastBar = useRef(bar)
  const measure = useCallback(() => {
    const tab = tabs.current[currentIndex.current]
    if (!tab) return
    const x = tab.offsetLeft
    const w = tab.offsetWidth
    if (x === lastBar.current.x && w === lastBar.current.w) return
    lastBar.current = { x, w }
    setBar(lastBar.current)
  }, [])

  useLayoutEffect(() => {
    currentIndex.current = index
    measure()
  }, [index, measure])

  useLayoutEffect(() => {
    window.addEventListener('resize', measure)
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    for (const t of tabs.current) if (t) observer?.observe(t)
    return () => {
      window.removeEventListener('resize', measure)
      observer?.disconnect()
    }
  }, [measure])

  function select(i: number) {
    setIndex(i)
    tabs.current[i]?.focus()
  }

  function onKeyDown(e: KeyboardEvent) {
    const last = MODES.length - 1
    const next =
      e.key === 'ArrowRight'
        ? (index + 1) % MODES.length
        : e.key === 'ArrowLeft'
          ? (index + last) % MODES.length
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? last
              : null
    if (next === null) return
    e.preventDefault()
    select(next)
  }

  return (
    <section ref={sectionRef} className="landing-modes" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="landing-h2">
        Vier Arten zu rätseln
      </h2>
      <div className="modes-tabs" role="tablist" aria-label="Spielarten" onKeyDown={onKeyDown}>
        <span
          className="modes-bar"
          aria-hidden
          style={{ transform: `translateX(${bar.x}px)`, width: bar.w, opacity: bar.w ? 1 : 0 }}
        />
        {MODES.map((m, i) => (
          <button
            key={m.id}
            ref={(el) => {
              tabs.current[i] = el
            }}
            type="button"
            role="tab"
            id={tabId(i)}
            aria-selected={i === index}
            aria-controls={panelId}
            tabIndex={i === index ? 0 : -1}
            className={`modes-tab${i === index ? ' is-on' : ''}`}
            onClick={() => select(i)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="modes-panel" role="tabpanel" id={panelId} aria-labelledby={tabId(index)} tabIndex={0}>
        {/* key: beim Wechsel gleitet das neue Beispiel herein und spielt von vorne */}
        <div key={mode.id} className="modes-swap">
          <p className="modes-text">{mode.text}</p>
          <div className="modes-preview">
            <SceneView scene={mode.scene} />
          </div>
        </div>
      </div>
    </section>
  )
}
