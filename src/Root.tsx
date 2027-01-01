import { Component, type ReactNode, useEffect, useRef, useState, type ComponentType } from 'react'
import type { CatalogEntry } from './content/catalog'
import { loadIdentity } from './multiplayer/identity'
import { Landing } from './ui/Landing'

type GameComponent = ComponentType<{ initialRoom?: string }>

interface Props {
  catalog: CatalogEntry[]
  storage: Storage | undefined
  initialRoom?: string
  loadGame: () => Promise<GameComponent>
  reload?: () => void
}

function schedulePreload(load: () => void) {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } }
  if (connection?.saveData) return
  if (typeof requestIdleCallback === 'function') {
    const id = requestIdleCallback(load)
    return () => cancelIdleCallback(id)
  }
  const id = window.setTimeout(load, 1000)
  return () => window.clearTimeout(id)
}

/** Zeigt sofort die Startseite und holt das grosse Spiel-Paket erst im Hintergrund oder beim Start. */
export function Root({ catalog, storage, initialRoom, loadGame, reload = () => window.location.reload() }: Props) {
  const [started, setStarted] = useState(() => Boolean(initialRoom || loadIdentity(storage)))
  const [Game, setGame] = useState<GameComponent | null>(null)
  const [failed, setFailed] = useState(false)
  const loading = useRef(false)
  const playRequested = useRef(started)

  function start() {
    playRequested.current = true
    setStarted(true)
  }

  useEffect(() => {
    function load(background: boolean) {
      if (loading.current) return
      loading.current = true
      loadGame().then(
        (component) => setGame(() => component),
        () => {
          if (background) {
            // Auch bei einem Klick während des Vorladens einmal neu versuchen.
            loading.current = false
            if (playRequested.current) load(false)
          } else {
            setFailed(true)
          }
        },
      )
    }

    if (Game || loading.current) return
    if (!started) return schedulePreload(() => load(true))
    load(false)
  }, [Game, started, loadGame])

  if (!started) return <Landing categories={catalog} onStart={start} />
  if (Game) return <GameBoundary reload={reload}><Game initialRoom={initialRoom} /></GameBoundary>
  if (failed) {
    return (
      <div className="boot" role="alert">
        <span>Das Spiel konnte nicht geladen werden.</span>
        <button type="button" className="btn btn-gold" onClick={reload}>
          Neu laden
        </button>
      </div>
    )
  }
  return (
    <div className="boot" role="status">
      <span className="boot-logo">gipfeli<b>IQ</b></span>
      {/* Gleich wie in index.html, damit beim Übergang nichts flackert */}
      <svg className="boot-ridge" viewBox="0 0 180 60" aria-hidden>
        <path d="M2 58 L40 30 L58 42 L90 8 L118 36 L136 24 L178 58" />
        <circle cx="90" cy="8" r="5" />
      </svg>
      <span className="boot-text">Lädt …</span>
    </div>
  )
}

class GameBoundary extends Component<{ reload: () => void, children: ReactNode }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="boot" role="alert">
        <span>Da ist etwas schiefgelaufen.</span>
        <button type="button" className="btn btn-gold" onClick={this.props.reload}>Neu laden</button>
      </div>
    )
  }
}
