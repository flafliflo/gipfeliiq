import { DoorOpen, Pencil, Users } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { questionCount, type Category } from '../content/types'
import type { Player } from '../domain/room'
import { Avatar } from './Avatar'
import { CategoryIcon } from './CategoryIcon'
import { GROUP_ORDER } from './groups'

interface Props {
  me: Player
  categories: Category[]
  online: boolean
  best: (key: string) => number
  onCreateRoom: () => void
  onJoinRoom: (code: string) => void
  onTrain: (categoryId: string) => void
  onEditName: () => void
}

export function Home({ me, categories, online, best, onCreateRoom, onJoinRoom, onTrain, onEditName }: Props) {
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const total = categories.reduce((sum, c) => sum + questionCount(c), 0)

  function join(e: FormEvent) {
    e.preventDefault()
    const normalized = code.trim().toUpperCase()
    if (!/^[A-Z]{4}$/.test(normalized)) {
      setError('Der Code hat 4 Buchstaben.')
      return
    }
    setError(null)
    onJoinRoom(normalized)
  }

  return (
    <main className="home">
      <header className="topbar">
        <span className="logo logo-small">
          gipfeli<span className="logo-iq">IQ</span>
        </span>
        <button type="button" className="me-chip" onClick={onEditName} aria-label={`Angemeldet als ${me.name}, Name ändern`}>
          <Avatar player={me} size={30} />
          <span>{me.name}</span>
          <Pencil aria-hidden size={14} />
        </button>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <p className="hero-hello">Grüezi {me.name}</p>
        <h1 id="hero-title" className="hero-title">
          Wer kommt zuerst
          <br />
          auf den Gipfel?
        </h1>
        <p className="hero-lead">
          {categories.length} Kategorien, {total} Fragen. Zuordnen, auf der Karte finden, in die richtige Reihenfolge bringen.
        </p>

        <div className="play-panel">
          <div className="play-create">
            <h2 className="panel-title">
              <Users aria-hidden size={20} /> Mit Freunden spielen
            </h2>
            <p className="muted">Raum erstellen, Code teilen, gemeinsam rätseln.</p>
            <button type="button" className="btn btn-gold btn-large" onClick={onCreateRoom}>
              Raum erstellen
            </button>
          </div>
          <form className="play-join" onSubmit={join} noValidate>
            <h2 className="panel-title">
              <DoorOpen aria-hidden size={20} /> Raum beitreten
            </h2>
            <label className="field-label" htmlFor="room-code">
              Raumcode
            </label>
            <div className="join-row">
              <input
                id="room-code"
                className="input input-code"
                value={code}
                maxLength={4}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                placeholder="ABCD"
                aria-invalid={error ? true : undefined}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
              />
              <button type="submit" className="btn btn-glacier">
                Beitreten
              </button>
            </div>
            {error && (
              <p role="alert" className="field-error">
                {error}
              </p>
            )}
          </form>
        </div>
        {!online && (
          <p className="offline-note">
            Hinweis: Der Online-Server ist noch nicht eingerichtet. Multiplayer funktioniert darum nur zwischen Tabs in diesem
            Browser.
          </p>
        )}
      </section>

      <section className="train" aria-labelledby="train-title">
        <h2 id="train-title" className="section-title">
          Allein trainieren
        </h2>
        <p className="muted">Wähle eine Kategorie: 10 Fragen, ohne Zeitdruck.</p>
        {GROUP_ORDER.map((group) => {
          const items = categories.filter((c) => c.group === group)
          if (items.length === 0) return null
          return (
            <div key={group} className="cat-group">
              <h3 className="cat-group-title">{group}</h3>
              <ul className="cat-grid">
                {items.map((c) => {
                  const score = best(c.id)
                  return (
                    <li key={c.id}>
                      <button type="button" className="cat-tile" onClick={() => onTrain(c.id)}>
                        <span className="cat-icon">
                          <CategoryIcon name={c.icon} size={22} />
                        </span>
                        <span className="cat-name">{c.name}</span>
                        <span className="cat-meta">
                          {questionCount(c)} Fragen{score > 0 ? `, Bestwert ${score}` : ''}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </section>
    </main>
  )
}
