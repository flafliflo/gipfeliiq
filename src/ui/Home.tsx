import { DoorOpen, Pencil, Users } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import type { Category } from '../content/types'
import { filterByScope, type ScopeFilter } from '../domain/selection'
import type { Player } from '../domain/room'
import { EffectSettings } from './Effects'
import { Avatar } from './Avatar'
import { CategoryIcon } from './CategoryIcon'
import { GROUP_ORDER, SCOPE_OPTIONS } from './groups'
import { Segmented } from './Segmented'
import { ProfileStrip } from './Profile'
import { SoloTiles } from './SoloTiles'

interface Props {
  journey?: Parameters<typeof ProfileStrip>[0]
  modes?: Omit<Parameters<typeof SoloTiles>[0], 'best'>
  me: Player
  categories: Category[]
  online: boolean
  best: (key: string) => number
  /** Oft gespielte Kategorien, häufigste zuerst */
  favorites: string[]
  onCreateRoom: () => void
  onJoinRoom: (code: string) => void
  onTrain: (categoryId: string) => void
  onEditName: () => void
}

export function Home({ journey, modes, me, categories, online, best, favorites, onCreateRoom, onJoinRoom, onTrain, onEditName }: Props) {
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [scope, setScope] = useState<ScopeFilter>('alle')
  const visible = filterByScope(categories, scope)
  const favoriteCats = favorites.flatMap((id) => visible.filter((c) => c.id === id)).slice(0, 4)
  const groups: { title: string; items: Category[] }[] = [
    ...(favoriteCats.length > 0 ? [{ title: 'Oft gespielt', items: favoriteCats }] : []),
    ...GROUP_ORDER.map((group) => ({ title: group as string, items: visible.filter((c) => c.group === group) })),
  ]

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
        <h1 id="hero-title" className="hero-title">
          Grüezi {me.name}
        </h1>

        <div className="play-row">
          <button type="button" className="btn btn-gold btn-large" onClick={onCreateRoom}>
            <Users aria-hidden size={20} /> Raum erstellen
          </button>
          <form className="play-join" onSubmit={join} noValidate>
            <label className="sr-only" htmlFor="room-code">
              Raumcode
            </label>
            <input
              id="room-code"
              className="input input-code"
              value={code}
              maxLength={4}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="CODE"
              aria-invalid={error ? true : undefined}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
            />
            <button type="submit" className="btn btn-glacier">
              <DoorOpen aria-hidden size={18} /> Beitreten
            </button>
          </form>
        </div>
        <button type="button" className="tv-entry" onClick={() => {
          const room = code.trim().toUpperCase()
          if (/^[A-Z]{4}$/.test(room)) location.assign(`?raum=${room}&tv=1`)
          else {
            setError('Gib den Raumcode mit 4 Buchstaben ein.')
            document.getElementById('room-code')?.focus()
          }
        }}>Als TV-Bildschirm öffnen</button>
        {error && (
          <p role="alert" className="field-error">
            {error}
          </p>
        )}
        {!online && <p className="offline-note">Noch kein Online-Server: Multiplayer geht nur zwischen Tabs in diesem Browser.</p>}
      </section>

      {journey && <ProfileStrip {...journey} />}
      {modes && <SoloTiles {...modes} best={best} />}

      <section className="train" aria-labelledby="train-title">
        <div className="train-head">
          <h2 id="train-title" className="section-title">
            Allein trainieren
          </h2>
          <Segmented label="Kategorien filtern" hideLabel options={SCOPE_OPTIONS} value={scope} onChange={setScope} />
        </div>
        {groups.map(({ title, items }) => {
          if (items.length === 0) return null
          return (
            <div key={title} className="cat-group">
              <h3 className="cat-group-title">{title}</h3>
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
                        {score > 0 && <span className="cat-meta">Bestwert {score}</span>}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </section>
      <EffectSettings />
    </main>
  )
}
