import { Check, Copy, Crown, LogOut } from 'lucide-react'
import { useEffect, useReducer, useState } from 'react'
import type { Category } from '../content/types'
import { pickQuestions, resolveQuestion } from '../domain/pick'
import { createRng, seedFrom, type Rng } from '../domain/random'
import { ranking } from '../domain/room'
import type { RoomSession } from '../multiplayer/session'
import { AnswerBoard } from './AnswerBoard'
import { Avatar } from './Avatar'
import { CategoryIcon } from './CategoryIcon'
import { CategoryPicker } from './CategoryPicker'
import type { GameMaps } from '../content/maps'
import { QuestionView } from './QuestionView'
import { Scoreboard } from './Scoreboard'
import { Trail } from './SoloGame'
import { Timer } from './Timer'

interface Props {
  session: RoomSession
  categories: Category[]
  maps: GameMaps
  rng: Rng
  onLeave: () => void
}

const MODES = [
  { value: 'together', label: 'Alle gleichzeitig' },
  { value: 'turns', label: 'Abwechselnd' },
] as const
const COUNTS = [5, 10, 15, 20].map((n) => ({ value: n, label: String(n) }))
const SECONDS = [20, 30, 45, 60].map((n) => ({ value: n, label: String(n) }))
const NOT_FOUND_AFTER_MS = 8000

/** Hört auf Änderungen der Sitzung und rendert neu. */
function useSession(session: RoomSession) {
  const [, rerender] = useReducer((n: number) => n + 1, 0)
  useEffect(() => session.subscribe(rerender), [session])
  return session
}

export function RoomScreen({ session, categories, maps, rng, onLeave }: Props) {
  useSession(session)
  const [notFound, setNotFound] = useState(false)
  const state = session.state

  useEffect(() => {
    if (state) return
    const id = setTimeout(() => setNotFound(true), NOT_FOUND_AFTER_MS)
    return () => clearTimeout(id)
  }, [state])

  const header = (
    <header className="room-bar">
      <span className="room-code-small">
        Raum <strong>{session.code}</strong>
      </span>
      <button type="button" className="btn btn-ghost btn-small" onClick={onLeave}>
        <LogOut aria-hidden size={16} />
        Raum verlassen
      </button>
    </header>
  )

  if (!state) {
    return (
      <main className="room">
        {header}
        <div className="room-wait">
          {notFound ? (
            <>
              <h1 className="section-title">Raum nicht gefunden</h1>
              <p className="muted">Prüfe den Code oder bitte den Host, den Raum neu zu öffnen.</p>
              <button type="button" className="btn btn-glacier" onClick={onLeave}>
                Zurück
              </button>
            </>
          ) : (
            <p className="pulse">Verbinde mit Raum {session.code} …</p>
          )}
        </div>
      </main>
    )
  }

  const me = session.me
  const host = state.players.find((p) => p.id === state.hostId)
  const hostGone = !session.hostPresent
  const banner = hostGone && (
    <p role="alert" className="banner">
      Der Host hat den Raum verlassen. Das Spiel geht erst weiter, wenn er zurückkommt.
    </p>
  )

  if (state.phase === 'lobby') {
    const chosen = categories.filter((c) => state.settings.categoryIds.includes(c.id))
    return (
      <main className="room">
        {header}
        {banner}
        <section className="lobby">
          <div className="lobby-code-card">
            <p className="field-label">Raumcode</p>
            <p className="lobby-code">{state.code}</p>
            <InviteButton code={state.code} />
          </div>

          <div className="lobby-players">
            <h2 className="panel-title">Spieler ({state.players.filter((p) => p.connected).length})</h2>
            <ul className="player-list">
              {state.players
                .filter((p) => p.connected)
                .map((p) => (
                  <li key={p.id} className="player">
                    <Avatar player={p} size={34} />
                    <span>
                      {p.name}
                      {p.id === me.id ? ' (du)' : ''}
                    </span>
                    {p.id === state.hostId && (
                      <span className="badge">
                        <Crown aria-hidden size={14} /> Host
                      </span>
                    )}
                  </li>
                ))}
            </ul>
          </div>

          {session.isHost ? (
            <div className="lobby-settings">
              <CategoryPicker
                categories={categories}
                selected={state.settings.categoryIds}
                onChange={(categoryIds) => session.updateSettings({ ...state.settings, categoryIds })}
              />
              <Segmented
                label="Spielart"
                options={MODES}
                value={state.settings.mode ?? 'together'}
                onChange={(mode) => session.updateSettings({ ...state.settings, mode })}
              />
              <Segmented
                label="Anzahl Fragen"
                options={COUNTS}
                value={state.settings.count}
                onChange={(count) => session.updateSettings({ ...state.settings, count })}
              />
              <Segmented
                label="Sekunden pro Frage"
                options={SECONDS}
                value={state.settings.seconds}
                onChange={(seconds) => session.updateSettings({ ...state.settings, seconds })}
              />
              <button
                type="button"
                className="btn btn-gold btn-large"
                disabled={state.settings.categoryIds.length === 0}
                onClick={() => session.start(pickQuestions(categories, state.settings.categoryIds, state.settings.count, rng))}
              >
                Spiel starten
              </button>
              {state.settings.categoryIds.length === 0 && <p className="muted">Wähle mindestens eine Kategorie.</p>}
            </div>
          ) : (
            <div className="lobby-settings">
              <p className="pulse">Warte, bis {host?.name ?? 'der Host'} startet …</p>
              {chosen.length > 0 && (
                <ul className="chosen-list" aria-label="Gewählte Kategorien">
                  {chosen.map((c) => (
                    <li key={c.id} className="pick is-on">
                      <CategoryIcon name={c.icon} size={16} />
                      {c.name}
                    </li>
                  ))}
                </ul>
              )}
              <p className="muted">
                {state.settings.count} Fragen, je {state.settings.seconds} Sekunden
              </p>
            </div>
          )}
        </section>
      </main>
    )
  }

  const ref = state.questions[state.index]
  const resolved = ref ? resolveQuestion(categories, ref) : null
  // Gleicher Seed für alle im Raum: alle sehen die Antworten in derselben Reihenfolge
  const questionRng = createRng(seedFrom(`${state.code}:${state.index}:${ref?.id ?? ''}`))
  const progress = (
    <div className="game-progress">
      <span>
        Frage {state.index + 1} von {state.questions.length}
      </span>
      <Trail count={state.questions.length} index={state.index} />
    </div>
  )

  if (state.phase === 'question') {
    const answered = state.players.filter((p) => p.connected && p.lastPoints !== null).length
    const connected = state.players.filter((p) => p.connected).length
    const turns = state.settings.mode === 'turns'
    const turnPlayer = turns ? state.players.find((p) => p.id === state.turnPlayerId) : undefined
    const myTurn = !turns || state.turnPlayerId === me.id
    const draft = session.draft
    return (
      <main className="room">
        {header}
        {banner}
        <div className="live-bar">
          {progress}
          {state.deadline && <Timer deadline={state.deadline} total={state.settings.seconds} />}
          <p className="muted live-answered">
            {turns ? (myTurn ? 'Du bist dran' : `${turnPlayer?.name ?? 'Jemand'} ist dran`) : `${answered} von ${connected} haben geantwortet`}
          </p>
        </div>
        {resolved && !myTurn ? (
          <section className="question" aria-labelledby="q-title">
            <p className="question-category">{resolved.category.name}</p>
            <h2 id="q-title" className="question-title">
              {questionTitle(resolved)}
            </h2>
            {turnPlayer && (
              <AnswerBoard
                resolved={resolved}
                maps={maps}
                entries={[{ player: turnPlayer, detail: draft?.playerId === turnPlayer.id ? draft.detail : null }]}
              />
            )}
          </section>
        ) : resolved ? (
          <QuestionView
            key={`${state.index}-${ref.id}`}
            resolved={resolved}
            rng={questionRng}
            maps={maps}
            live
            onDraft={turns ? (detail) => session.sendDraft(state.index, detail) : undefined}
            onChecked={(points, detail) => session.answer(state.index, points, detail)}
            onDone={() => {}}
          />
        ) : (
          <p className="muted">Diese Frage fehlt in deiner Version. Bitte Seite neu laden.</p>
        )}
      </main>
    )
  }

  const isLast = state.index + 1 >= state.questions.length
  if (state.phase === 'reveal') {
    const mine = state.players.find((p) => p.id === me.id)
    return (
      <main className="room">
        {header}
        {banner}
        <div className="live-bar">{progress}</div>
        <section className="reveal" aria-labelledby="reveal-title">
          <h1 id="reveal-title" className="section-title">
            Zwischenstand
          </h1>
          {mine && mine.lastPoints !== null && <p className="reveal-mine">Du: +{mine.lastPoints} Punkte</p>}
          {resolved && (
            <>
              <h2 className="question-title">{questionTitle(resolved)}</h2>
              <AnswerBoard
                resolved={resolved}
                maps={maps}
                showSolution
                entries={state.players
                  .filter((p) => p.lastPoints !== null)
                  .map((p) => ({ player: p, detail: p.lastAnswer }))}
              />
            </>
          )}
          <Scoreboard state={state} meId={me.id} />
          {session.isHost ? (
            <button type="button" className="btn btn-gold btn-large" onClick={() => session.next()} autoFocus>
              {isLast ? 'Zum Ergebnis' : 'Nächste Frage'}
            </button>
          ) : (
            <p className="pulse">Gleich geht’s weiter …</p>
          )}
        </section>
      </main>
    )
  }

  // Ziel: Podest und Rangliste
  const podium = ranking(state).slice(0, 3)
  return (
    <main className="room">
      {header}
      {banner}
      <section className="finish" aria-labelledby="finish-title">
        <h1 id="finish-title" className="hero-title">
          {podium[0] ? `${podium[0].name} steht auf dem Gipfel!` : 'Fertig!'}
        </h1>
        <ol className="podium" aria-label="Podest">
          {podium.map((p, i) => (
            <li key={p.id} className={`podium-step podium-${i + 1}`}>
              <Avatar player={p} size={i === 0 ? 64 : 48} />
              <span className="podium-name">{p.name}</span>
              <span className="podium-score">{p.score}</span>
              <span className="podium-block" aria-hidden>
                {i + 1}
              </span>
            </li>
          ))}
        </ol>
        <Scoreboard state={state} meId={me.id} />
        {session.isHost ? (
          <button
            type="button"
            className="btn btn-gold btn-large"
            onClick={() => session.start(pickQuestions(categories, state.settings.categoryIds, state.settings.count, rng))}
          >
            Neue Runde
          </button>
        ) : (
          <p className="muted">Der Host kann eine neue Runde starten.</p>
        )}
      </section>
    </main>
  )
}

function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <fieldset className="segmented">
      <legend className="field-label">{label}</legend>
      <div className="segmented-row">
        {options.map((o) => (
          <label key={o.value} className={`segment${o.value === value ? ' is-on' : ''}`}>
            <input type="radio" name={label} checked={o.value === value} onChange={() => onChange(o.value)} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Überschrift einer Frage, auch für Zuschauer und die Auflösung. */
function questionTitle(resolved: NonNullable<ReturnType<typeof resolveQuestion>>): string {
  return resolved.kind === 'place' ? `Wo liegt «${resolved.question.name}»?` : resolved.question.prompt
}

function InviteButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  const link = `${window.location.origin}${window.location.pathname}?raum=${code}`
  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }
  return (
    <button type="button" className="btn btn-glacier btn-small" onClick={copy}>
      {copied ? <Check aria-hidden size={16} /> : <Copy aria-hidden size={16} />}
      {copied ? 'Link kopiert' : 'Einladungslink kopieren'}
    </button>
  )
}
