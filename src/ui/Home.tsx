import type { ModeId } from '../storage/best-scores'
import { modes } from './modes'

interface Props {
  best: (mode: ModeId) => number
  onStart: (mode: ModeId) => void
}

export function Home({ best, onStart }: Props) {
  return (
    <main className="home">
      <header className="home-header">
        <h1 className="logo">
          gipfeli<span className="logo-iq">IQ</span>
        </h1>
        <p className="home-intro">Das Schweizer Wissensspiel. Fünf Fragen pro Runde, kein Konto, gleich loslegen.</p>
      </header>

      <nav className="signpost" aria-label="Spielmodi">
        <div className="signpost-pole" aria-hidden />
        <div className="signpost-head" aria-hidden>
          <span>gipfeliIQ</span>
          <span>1291 m</span>
        </div>
        {modes.map((mode) => {
          const score = best(mode.id)
          return (
            <button key={mode.id} type="button" className="sign" onClick={() => onStart(mode.id)}>
              <span className="sign-main">
                <span className="sign-name">{mode.name}</span>
                <span className="sign-desc">{mode.description}</span>
              </span>
              <span className="sign-side">
                <span className="sign-time">{mode.duration}</span>
                {score > 0 && <span className="sign-best">Bestwert {score}</span>}
              </span>
            </button>
          )
        })}
      </nav>
    </main>
  )
}
