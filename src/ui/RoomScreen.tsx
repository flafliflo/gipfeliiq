import { Check, Copy, Crown, LogOut } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { wonRoom } from '../effects/room'
import type { Category } from '../content/types'
import { pickQuestions, resolveQuestion } from '../domain/pick'
import { createRng, seedFrom, type Rng } from '../domain/random'
import { ranking, teamNames, teamScores, teamsReady, type RoomState } from '../domain/room'
import type { RoomSession } from '../multiplayer/session'
import type { ProfileStore } from '../storage/profile'
import type { SoloStore } from '../storage/solo'
import type { GameMaps } from '../content/maps'
import { FinishEffects, SoundButton } from './Effects'
import { useSound } from './useSound'
import { RoundGains } from './Profile'
import { RoomReactions } from './RoomReactions'
import { useRoomProgress } from './useRoomProgress'
import { AnswerBoard } from './AnswerBoard'
import { Avatar } from './Avatar'
import { CategoryIcon } from './CategoryIcon'
import { CategoryPicker } from './CategoryPicker'
import { QuestionView } from './QuestionView'
import { Scoreboard } from './Scoreboard'
import { Segmented } from './Segmented'
import { Trail } from './SoloGame'
import { Timer } from './Timer'

interface Props {
  profile?: ProfileStore
  solo?: SoloStore
  session: RoomSession
  categories: Category[]
  maps: GameMaps
  rng: Rng
  /** Oft gespielte Kategorien (Knopf „Meine Favoriten“) */
  favorites?: string[]
  /** Host startet eine Runde mit diesen Kategorien (für die Statistik) */
  onStart?: (categoryIds: string[]) => void
  onLeave: () => void
}

const OPTIONS = [
  ['speedBonus', 'Tempo-Bonus', 'Bis zu 50 % mehr für Tempo.'],
  ['jokers', 'Joker', 'Einmal pro Runde doppelt punkten.'],
  ['teams', 'Teams', 'Der höhere Punkteschnitt gewinnt.'],
] as const

const MODES = [
  { value: 'together', label: 'Alle gleichzeitig' },
  { value: 'turns', label: 'Abwechselnd' },
] as const
const COUNTS = [5, 10, 15, 20].map((n) => ({ value: n, label: String(n) }))
const SECONDS = [20, 30, 45, 60].map((n) => ({ value: n, label: String(n) }))
const NOT_FOUND_AFTER_MS = 8000

/**
 * Hört auf Änderungen der Sitzung und rendert neu. Der Zähler wird nach dem Abonnieren nochmals verglichen,
 * damit ein Zustand nicht verloren geht, der zwischen dem ersten Rendern und dem Abonnieren ankommt.
 */
function useSession(session: RoomSession) {
  const subscribe = useCallback((listener: () => void) => session.subscribe(listener), [session])
  useSyncExternalStore(subscribe, () => session.revision)
  return session
}

export function RoomScreen({ session, profile, solo, categories, maps, rng, favorites = [], onStart, onLeave }: Props) {
  function startRound(settings: { categoryIds: string[]; count: number }) {
    onStart?.(settings.categoryIds)
    session.start(pickQuestions(categories, settings.categoryIds, settings.count, rng))
  }

  useSession(session)
  const [submittedQuestion, setSubmittedQuestion] = useState('')
  const [notFound, setNotFound] = useState(false)
  const state = session.state
  const play = useSound()
  const latest = session.bubbles.at(-1)?.id ?? 0
  const received = useRef(latest)
  useEffect(() => {
    if (latest <= received.current) return
    received.current = latest
    play({ reaction: true })
  }, [latest, play])
  const { check, gains, round, ready } = useRoomProgress(state, session.me.id, profile, solo)

  useEffect(() => {
    if (state) return
    const id = setTimeout(() => setNotFound(true), NOT_FOUND_AFTER_MS)
    return () => clearTimeout(id)
  }, [state])

  // Jede neue Ansicht (Frage, Auflösung, Ziel) beginnt oben
  const view = state ? `${state.phase}-${state.index}` : ''
  const room = useRef<HTMLElement>(null)
  const shownView = useRef(view)
  useEffect(() => {
    if (shownView.current === view) return
    shownView.current = view
    const heading = room.current?.querySelector<HTMLElement>('h1, h2')
    if (heading) {
      heading.tabIndex = -1
      heading.focus({ preventScroll: true })
    }
    window.scrollTo(0, 0)
  }, [view])

  const question = round + ':' + state?.index
  const submitted = submittedQuestion === question
  const turns = state?.settings.mode === 'turns'
  const turnPlayer = turns ? state.players.find(p => p.id === state.turnPlayerId) : undefined
  const myTurn = !turns || state.turnPlayerId === session.me.id
  const header = (
    <>
      {!session.online && <p className="banner" role="status">Verbindung unterbrochen. Wir verbinden dich neu.</p>}
      {session.missedAnswer && <p className="banner" role="alert">Deine Antwort kam nicht rechtzeitig an.</p>}
      <header className="room-bar">
        <span className="room-code-small">
          Raum <strong>{session.code}</strong>
        </span>
        <SoundButton />
        <button type="button" className="btn btn-ghost btn-small" onClick={onLeave}>
          <LogOut aria-hidden size={16} />
          Raum verlassen
        </button>
      </header>
      {turns && (
        <p role="status" className="muted live-answered">
          {state.phase === 'question' && (myTurn ? 'Du bist dran' : (turnPlayer?.name ?? 'Jemand') + ' ist dran')}
        </p>
      )}
    </>
  )

  if (!state) {
    return (
      <main ref={room} className="room">
        {header}
        <div className="room-wait">
          {notFound && session.present.some(p => p.id !== session.me.id) ? (
            <p role="status">Der Host ist gerade nicht da. Wir warten weiter.</p>
          ) : notFound ? (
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
  const hostGone = session.online && !session.hostPresent
  const banner = hostGone && (
    <p role="alert" className="banner">
      Der Host hat den Raum verlassen. Das Spiel geht erst weiter, wenn er zurückkommt.
    </p>
  )

  const mine = state.players.find((p) => p.id === me.id)
  const blocked = !teamsReady(state)
  const reason = blocked && <p className="muted">Jedes Team braucht mindestens eine Person.</p>
  const otherTeam = mine?.team === teamNames[0] ? teamNames[1] : teamNames[0]
  const changeTeam = state.settings.teams && mine && (
    <button type="button" className="btn btn-glacier" onClick={() => session.switchTeam(otherTeam)}>
      Zu den {otherTeam === 'Steinböcke' ? 'Steinböcken' : 'Murmeltieren'} wechseln
    </button>
  )

  if (state.phase === 'lobby') {
    const chosen = categories.filter((c) => state.settings.categoryIds.includes(c.id))
    return (
      <main ref={room} className="room">
        {header}
        {banner}
        <RoomReactions session={session} />
        <section className="lobby">
          <div className="lobby-code-card">
            <p className="field-label">Raumcode</p>
            <p className="lobby-code">{state.code}</p>
            <InviteButton code={state.code} />
          </div>

          <div className="lobby-players">
            <h2 className="panel-title">Spieler ({state.players.filter((p) => p.connected).length})</h2>
            {(state.settings.teams ? teamNames : [undefined]).map((team) => {
              const members = state.players.filter((p) => p.connected && (!team || p.team === team))
              return (
                <div key={team ?? 'all'}>
                  {team && <h3 className="team-name">{team} ({members.length})</h3>}
                  <ul className="player-list">
                    {members.map((p) => (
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
              )
            })}
            {state.settings.teams && (
              <div className="team-actions">
                {changeTeam}
                {session.isHost && (
                  <button type="button" className="btn btn-ghost" onClick={() => session.shuffleTeams(rng)}>
                    Teams mischen
                  </button>
                )}
              </div>
            )}
          </div>

          {session.isHost ? (
            <div className="lobby-settings">
              <CategoryPicker
                categories={categories}
                selected={state.settings.categoryIds}
                favorites={favorites}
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
              <div>
                {OPTIONS.map(([key, name, hint]) => (
                  <label key={key} className="room-option">
                    <input
                      type="checkbox"
                      role="switch"
                      aria-label={name}
                      checked={!!state.settings[key]}
                      onChange={(e) => session.updateSettings({ ...state.settings, [key]: e.target.checked })}
                    />
                    <span>{name}<small>{hint}</small></span>
                  </label>
                ))}
              </div>
              {reason}
              <button
                type="button"
                className="btn btn-gold btn-large"
                disabled={blocked || state.settings.categoryIds.length === 0}
                onClick={() => startRound(state.settings)}
              >
                Spiel starten
              </button>
              {state.settings.categoryIds.length === 0 && <p className="muted">Wähle mindestens eine Kategorie.</p>}
            </div>
          ) : (
            <div className="lobby-settings">
              <p className="pulse">Warte, bis {host?.name ?? 'der Host'} startet …</p>
              {OPTIONS.filter(([key]) => state.settings[key]).map(([, name, hint]) => (
                <p key={name}><strong>{name}</strong> {hint}</p>
              ))}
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
    const deadline = session.localDeadline
    const draft = session.draft
    return (
      <main ref={room} className="room">
        {header}
        {banner}
        <div className="live-bar">
          {progress}
          {deadline !== null && <Timer key={state.index} canAnswer={!!resolved && myTurn && mine?.lastPoints === null && !submitted}
            deadline={deadline} total={state.settings.seconds} />}
          {!turns && <p className="muted live-answered">{answered} von {connected} haben geantwortet</p>}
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
          <RoomQuestion
            session={session}
            state={state}
            check={(points) => {
              setSubmittedQuestion(question)
              play({ points })
              check(points)
            }}
            key={`${state.index}-${ref.id}`}
            resolved={resolved}
            rng={questionRng}
            maps={maps}
          />
        ) : (
          <p className="muted">Diese Frage fehlt in deiner Version. Bitte Seite neu laden.</p>
        )}
        <RoomReactions session={session} />
      </main>
    )
  }

  const isLast = state.index + 1 >= state.questions.length
  if (state.phase === 'reveal') {
    return (
      <main ref={room} className="room">
        {header}
        {banner}
        <RoomReactions session={session} />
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
                  .filter(p => state.settings.mode !== 'turns' || p.id === state.turnPlayerId)
                  .map((p) => ({ player: p, detail: p.lastAnswer }))}
              />
            </>
          )}
          {state.settings.teams && <TeamBar state={state} />}
          <Scoreboard state={state} meId={me.id} />
          {session.isHost ? (
            <button type="button" className="btn btn-gold btn-large" onClick={() => session.next()}>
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
  const [first, second] = teamScores(state)
  const winners = first === second ? 'Beide Teams' : first > second ? 'Die Steinböcke' : 'Die Murmeltiere'
  const podium = ranking(state).slice(0, 3)
  return (
    <main ref={room} className="room">
      {header}
      {banner}
      <RoomReactions session={session} />
      {ready && (
        <FinishEffects key={round} round={round} won={wonRoom(state, me.id)}
          badges={gains.badges.length} stations={gains.stations.length} />
      )}
      <section className="finish" aria-labelledby="finish-title">
        <h1 id="finish-title" className="hero-title">
          {state.settings.teams ? winners + ' stehen auf dem Gipfel!' : podium[0] ? `${podium[0].name} steht auf dem Gipfel!` : 'Fertig!'}
        </h1>
        {state.settings.teams && <TeamBar state={state} />}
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
        {profile && <RoundGains gains={gains} />}
        <Scoreboard state={state} meId={me.id} />
        {state.settings.teams && <p>Nächste Runde: {mine?.team}</p>}
        {changeTeam}
        {reason}
        {session.isHost ? (
          <button
            disabled={blocked}
            type="button"
            className="btn btn-gold btn-large"
            onClick={() => startRound(state.settings)}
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

function TeamBar({ state }: { state: RoomState }) {
  const scores = teamScores(state)
  return (
    <div className="team-bar" role="group" aria-label="Teamwertung">
      {teamNames.map((name, i) => (
        <span key={name}>{name} <strong>{scores[i]}</strong></span>
      ))}
    </div>
  )
}

interface RoomQuestionProps extends Pick<Props, 'session' | 'maps' | 'rng'> {
  state: RoomState
  check: (points: number) => void
  resolved: NonNullable<ReturnType<typeof resolveQuestion>>
}

function RoomQuestion({ session, state, check, resolved, maps, rng }: RoomQuestionProps) {
  const [joker, setJoker] = useState(false)
  const [checked, setChecked] = useState(false)
  const mine = state.players.find((p) => p.id === session.me.id)
  if (!checked && mine?.lastPoints != null) {
    return <p role="status">Deine Antwort zählt schon. Warte auf die Auflösung.</p>
  }
  const available = state.settings.jokers && mine && !mine.jokerUsed && mine.lastPoints === null && !checked
  return (
    <>
      {available && (
        <button type="button" className="btn joker" aria-pressed={joker} onClick={() => setJoker(!joker)}>
          {joker && <Check aria-hidden size={18} />}
          Joker: doppelte Punkte
        </button>
      )}
      {checked && mine?.lastPoints == null && <p role="status">Der Host hat deine Punkte noch nicht bestätigt.</p>}
      <QuestionView
        resolved={resolved}
        rng={rng}
        maps={maps}
        live
        onDraft={state.settings.mode === 'turns' ? (detail) => session.sendDraft(state.index, detail) : undefined}
        onChecked={(points, detail) => {
          check(points)
          setChecked(true)
          session.answer(state.index, points, detail, !!available && joker)
        }}
        onDone={() => {}}
      />
      {mine?.lastJoker && <p role="status" className="reveal-mine">Dein Joker zählt! Insgesamt +{mine.lastPoints} Punkte</p>}
    </>
  )
}
