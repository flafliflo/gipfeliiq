import { Check, Copy, Crown, LogOut } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { wonRoom } from '../effects/room'
import type { AnswerDetail } from '../domain/room'
import { seenQuestions } from '../storage/history'
import { usePlayScreen } from './usePlayScreen'
import type { Category } from '../content/types'
import { pickQuestions, resolveQuestion } from '../domain/pick'
import { createRng, seedFrom, type Rng } from '../domain/random'
import { mixParty, type PartySources } from '../domain/party-pick'
import { isParty } from '../domain/party'
import { PartyStep } from './party/PartyStep'
import { Results, StakeResult } from './party/Results'
import { active, stepSeconds, expectedLength, ranking, teamNames, teamScores, teamsReady, turnsPerPlayer, type RoomState } from '../domain/room'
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
  sources?: PartySources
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
  ['party', 'Partyrunden', 'Schätzen, Bluff und «Wer von uns?» zwischen den Fragen.'],
  ['finale', 'Finale', 'Vor der letzten Frage setzt jeder Punkte.'],
  ['speedBonus', 'Tempo-Bonus', 'Bis zu 50 % mehr für Tempo.'],
  ['jokers', 'Joker', 'Einmal pro Runde doppelt punkten.'],
  ['teams', 'Teams', 'Der höhere Punkteschnitt gewinnt.'],
  ['autoNext', 'Automatisch weiter', 'Nach der Auflösung geht es von selbst weiter.'],
] as const

const MODES = [
  { value: 'together', label: 'Alle gleichzeitig' },
  { value: 'turns', label: 'Abwechselnd' },
] as const
const PER_PLAYER = turnsPerPlayer.map(value => ({ value, label: String(value) }))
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

export function RoomScreen({ sources, session, profile, solo, categories, maps, rng, favorites = [], onStart, onLeave }: Props) {
  useSession(session)
  const [submittedQuestion, setSubmittedQuestion] = useState('')
  const [notFound, setNotFound] = useState(false)
  const state = session.state
  const dialog = useRef<HTMLDialogElement>(null)
  const confirmLeave = state ? !!session.successor : session.present.some(p => p.id !== session.me.id)
  const previousHost = useRef(state?.hostId)
  const [notice, setNotice] = useState('')
  const hostId = state?.hostId
  const hostName = state?.players.find(p => p.id === hostId)?.name
  useEffect(() => {
    if (previousHost.current && previousHost.current !== hostId) setNotice(hostName + ' ist jetzt Host.')
    previousHost.current = hostId
  }, [hostId, hostName])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 4000)
    return () => clearTimeout(timer)
  }, [notice])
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
    const heading = room.current?.querySelector<HTMLElement>('h1, h2:not(#leave-title)')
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
  const mine = state?.players.find(p => p.id === session.me.id)
  const ref = state?.questions[state.index]
  const resolved = ref && !isParty(ref) && state?.phase !== 'finished' ? resolveQuestion(categories, ref) : null
  usePlayScreen(true, state?.phase === 'stake' ? undefined : ref?.id)
  const sounded = useRef('')
  useEffect(() => {
    if (turns || state?.phase !== 'reveal' || mine?.lastBase == null || sounded.current === question) return
    sounded.current = question
    play({ points: mine.lastBase })
  }, [turns, state?.phase, mine, question, play])
  const header = (
    <>
      {!session.online && <p className="banner" role="status">Verbindung unterbrochen. Wir verbinden dich neu.</p>}
      {session.missedAnswer && <p className="banner" role="alert">Deine Antwort kam nicht rechtzeitig an.</p>}
      <header className="room-bar">
        <span className="room-code-small">
          Raum <strong>{session.code}</strong>
        </span>
        <SoundButton />
        <button type="button" className="btn btn-ghost btn-small" onClick={() => confirmLeave ? dialog.current?.showModal() : onLeave()}>
          <LogOut aria-hidden size={16} />
          Raum verlassen
        </button>
      </header>
      {notice && <p role="status" className="banner">{notice}</p>}
      <dialog ref={dialog} className="leave-dialog" aria-labelledby="leave-title">
        <h2 id="leave-title">Raum verlassen?</h2>
        <p>{session.isHost && session.successor ? session.successor.name + ' übernimmt den Raum.' : 'Deine Punkte bleiben.'} Mit dem Code kannst du wieder beitreten.</p>
        <div className="team-actions">
          <button className="btn btn-glacier" onClick={() => dialog.current?.close()}>Bleiben</button>
          <button className="btn btn-ghost" onClick={onLeave}>Verlassen</button>
        </div>
      </dialog>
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
  const hostGone = session.online && !session.hostPresent
  const banner = hostGone && (
    <p role="alert" className="banner">
      Der Host ist weg. Gleich übernimmt jemand anderes.
    </p>
  )

  const blocked = !teamsReady(state)
  const reason = blocked && <p className="muted">Jedes Team braucht mindestens eine Person.</p>
  const otherTeam = mine?.team === teamNames[0] ? teamNames[1] : teamNames[0]
  const changeTeam = state.settings.teams && mine && (
    <button type="button" className="btn btn-glacier" onClick={() => session.switchTeam(otherTeam)}>
      Zu den {otherTeam === 'Steinböcke' ? 'Steinböcken' : 'Murmeltieren'} wechseln
    </button>
  )

  const { settings } = state
  const empty = !settings.categoryIds.length
  const length = expectedLength(state)
  const last = state.index + 1 >= length
  const startRound = () => {
    const count = turns ? (settings.perPlayer ?? turnsPerPlayer[0]) * state.players.filter(p => p.connected).length : settings.count
    onStart?.(settings.categoryIds)
    const seen = seenQuestions()
    const quiz = pickQuestions(categories, settings.categoryIds, count, rng, undefined, seen)
    session.start(settings.party && !turns && sources ? mixParty(quiz, sources, {
      players: state.players.filter(p => p.connected).length, categoryIds: settings.categoryIds, seen, rng,
    }) : quiz)
  }
  const reactions = <RoomReactions session={session} />
  const actions = session.isHost ? (
    <footer className="room-actions">
      {reactions}
      {state.phase === 'reveal' ? (
        <div className="reveal-actions">
          <button type="button" className="btn btn-gold btn-large" onClick={() => session.next()}>
            {last ? 'Zum Ergebnis' : 'Nächste Frage'}
            {session.localNextAt !== null && <Countdown deadline={session.localNextAt} host />}
          </button>
          {settings.autoNext && (
            <button className="btn btn-ghost" onClick={() => session.togglePause()}>
              {state.nextAt == null ? 'Weiterlaufen' : 'Pause'}
            </button>
          )}
        </div>
      ) : (
        <>
          {reason}
          {empty && <p className="muted">Wähle mindestens eine Kategorie.</p>}
          <button type="button" className="btn btn-gold btn-large" disabled={blocked || empty} onClick={startRound}>
            {state.phase === 'lobby' ? 'Spiel starten' : 'Neue Runde'}
          </button>
        </>
      )}
    </footer>
  ) : null
  const betHint = <small className="muted">Wer zuschaut, tippt mit: +25 Punkte.</small>

  if (state.phase === 'lobby') {
    const options = OPTIONS.filter(([key]) => !turns || (key !== 'party' && key !== 'finale'))
    const chosen = categories.filter((c) => state.settings.categoryIds.includes(c.id))
    return (
      <main ref={room} className="room">
        {header}
        {banner}
        {!session.isHost && reactions}
        <section className="lobby">
          <div className="lobby-code-card">
            <p className="field-label">Raumcode</p>
            <p className="lobby-code">{state.code}</p>
            <InviteButton code={state.code} />
            {session.isHost && <>
              <p>Für TV oder Laptop: gleicher Link, dann «Als TV-Bildschirm öffnen».</p>
              <a className="btn btn-ghost" href={`?raum=${state.code}&tv=1`} target="_blank" rel="noopener">TV-Ansicht öffnen</a>
            </>}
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
                rng={rng}
                categories={categories}
                selected={state.settings.categoryIds}
                favorites={favorites}
                onChange={(categoryIds) => session.updateSettings({ ...state.settings, categoryIds })}
              />
              <div>
                <Segmented
                  label="Spielart"
                  options={MODES}
                  value={settings.mode ?? 'together'}
                  onChange={mode => session.updateSettings({ ...settings, mode })}
                />
                {turns && betHint}
              </div>
              {turns ? (
                <Segmented
                  label="Fragen pro Person"
                  options={PER_PLAYER}
                  value={settings.perPlayer ?? turnsPerPlayer[0]}
                  onChange={perPlayer => session.updateSettings({ ...settings, perPlayer })}
                />
              ) : (
                <Segmented
                  label="Anzahl Fragen"
                  options={COUNTS}
                  value={settings.count}
                  onChange={count => session.updateSettings({ ...settings, count })}
                />
              )}
              <Segmented
                label="Sekunden pro Frage"
                options={SECONDS}
                value={state.settings.seconds}
                onChange={(seconds) => session.updateSettings({ ...state.settings, seconds })}
              />
              <div>
                {options.map(([key, name, hint]) => (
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
            </div>
          ) : (
            <div className="lobby-settings">
              <p className="pulse">Warte, bis {hostName ?? 'der Host'} startet …</p>
              {turns && betHint}
              {options.filter(([key]) => state.settings[key]).map(([, name, hint]) => (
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
        {actions}
      </main>
    )
  }

  // Gleicher Seed für alle im Raum: alle sehen die Antworten in derselben Reihenfolge
  const questionRng = createRng(seedFrom(`${state.code}:${state.index}:${ref?.id ?? ''}`))
  const progress = (
    <div className="game-progress">
      <span>
        Frage {state.index + 1} von {length}
      </span>
      <Trail count={length} index={state.index} />
    </div>
  )

  if (active(state)) {
    const special = (!!ref && isParty(ref)) || state.phase === 'stake'
    const answered = state.players.filter((p) => p.connected && !p.joinedLate && p.lastPoints !== null).length
    const connected = state.players.filter((p) => p.connected && !p.joinedLate).length
    const missing = state.players.filter(p => p.connected && !p.joinedLate && p.lastPoints === null)
    const deadline = session.localDeadline
    const draft = session.draft
    return (
      <main ref={room} className="room">
        {header}
        {banner}
        <div className="live-bar">
          {progress}
          {deadline !== null && <Timer key={view} canAnswer={(special || !!resolved) && myTurn && mine?.lastPoints === null && !submitted}
            deadline={deadline} total={stepSeconds(state)} />}
          {!turns && <p role="status" className="muted live-answered">{answered} von {connected} haben geantwortet</p>}
          {!turns && mine?.lastPoints != null && missing.length > 0 && (
            <p className="muted live-answered">Es fehlen: {missing.slice(0, 3).map(p => p.name).join(', ')}
              {missing.length > 3 && ' und ' + (missing.length - 3) + ' weitere'}
            </p>
          )}
          {!turns && session.isHost && (special || answered * 2 >= connected) && (
            <button className="btn btn-ghost" onClick={() => session.reveal()}>
              {state.phase === 'stake' ? 'Frage zeigen' : ref?.kind === 'bluff' && state.phase === 'question' ? 'Jetzt abstimmen' : 'Jetzt auflösen'}
            </button>
          )}
        </div>
        {!myTurn && mine?.connected && turnPlayer && deadline !== null && (
          <RoomBet key={question} session={session} name={turnPlayer.name} bet={mine.bet}
            closes={deadline - settings.seconds * 500} />
        )}
        {special ? <PartyStep key={view} session={session} state={state} category={resolved?.category.name} />
          : resolved && !myTurn ? (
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
              if (turns) play({ points })
              check(points)
            }}
            key={question}
            resolved={resolved}
            rng={questionRng}
            maps={maps}
          />
        ) : (
          <p className="muted">Diese Frage fehlt in deiner Version. Bitte Seite neu laden.</p>
        )}
        {reactions}
      </main>
    )
  }

  if (state.phase === 'reveal') {
    return (
      <main ref={room} className="room">
        {header}
        {banner}
        {!session.isHost && reactions}
        <div className="live-bar reveal-progress">
          {progress}
          {!session.isHost && session.localNextAt !== null && <Countdown deadline={session.localNextAt} />}
        </div>
        <section className="reveal" aria-labelledby="reveal-title">
          <h1 id="reveal-title" className="section-title">
            Zwischenstand
          </h1>
          {mine?.betWon !== undefined && (
            <p className="reveal-mine">{mine.betWon ? 'Richtig getippt: +25 Punkte' : 'Knapp daneben getippt'}</p>
          )}
          {mine && mine.lastPoints !== null && <p className="reveal-mine">Du: +{mine.lastPoints} Punkte</p>}
          {mine && <StakeResult player={mine} />}
          {ref && isParty(ref) && <><h2 className="question-title">{ref.party.prompt}</h2><Results state={state} /></>}
          {mine?.lastJoker && <p>Dein Joker zählt!</p>}
          {resolved && (
            <>
              <h2 className="question-title">{questionTitle(resolved)}</h2>
              <RevealAnswers state={state} resolved={resolved} maps={maps} session={session} />
            </>
          )}
          {state.settings.teams && <TeamBar state={state} />}
          <Scoreboard state={state} meId={me.id} />
          {!session.isHost && state.nextAt == null && <p className="pulse">Warte auf den Host …</p>}
        </section>
        {actions}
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
      {!session.isHost && reactions}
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
        {session.isHost ? (
          <button type="button" className="btn btn-ghost" onClick={() => session.lobby()}>Andere Kategorien</button>
        ) : (
          <p className="muted">Der Host kann eine neue Runde starten.</p>
        )}
      </section>
      {actions}
    </main>
  )
}

/** Überschrift einer Frage, auch für Zuschauer und die Auflösung. */
function questionTitle(resolved: NonNullable<ReturnType<typeof resolveQuestion>>): string {
  return resolved.kind === 'place' ? `Wo liegt «${resolved.question.name}»?` : resolved.question.prompt
}

function RoomBet({ session, name, bet, closes }: {
  session: RoomSession
  name: string
  bet?: boolean
  closes: number
}) {
  const [closed, setClosed] = useState(() => Date.now() >= closes)
  useEffect(() => {
    const timer = setTimeout(() => setClosed(true), Math.max(0, closes - Date.now()))
    return () => clearTimeout(timer)
  }, [closes])

  if (bet !== undefined) return <p role="status">Dein Tipp: {bet ? 'Ja' : 'Nein'}</p>
  if (closed) return <p role="status">Keine Wetten mehr</p>
  return (
    <div className="room-bet">
      <strong>Schafft {name} das?</strong>
      <button type="button" className="btn btn-glacier" onClick={() => session.bet(true)}>Ja</button>
      <button type="button" className="btn btn-glacier" onClick={() => session.bet(false)}>Nein</button>
    </div>
  )
}

const QrCode = lazy(() => import('./QrCode'))

function InviteButton({ code }: { code: string }) {
  const [fallback, setFallback] = useState(false)
  const share = navigator.maxTouchPoints > 0 && typeof navigator.share === 'function'
  const [copied, setCopied] = useState(false)
  const link = `${window.location.origin}${window.location.pathname}?raum=${code}`
  async function copy() {
    setFallback(false)
    if (share) {
      try {
        await navigator.share({ title: 'gipfeliIQ', text: 'Spiel mit: Raum ' + code, url: link })
        return
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
      setFallback(true)
    }
  }
  return (<>
    <Suspense><QrCode link={link} /></Suspense>
    <button type="button" className="btn btn-glacier btn-small" onClick={copy}>
      {copied ? <Check aria-hidden size={16} /> : <Copy aria-hidden size={16} />}
      {copied ? 'Link kopiert' : share ? 'Einladungslink teilen' : 'Einladungslink kopieren'}
    </button>
    {fallback && <p className="invite-link">{link}</p>}
  </>)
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

function Countdown({ deadline, host }: { deadline: number; host?: boolean }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(timer)
  }, [])
  const seconds = Math.max(0, Math.ceil((deadline - now) / 1000)) + ' s'
  return host ? ' (' + seconds + ')' : <span role="timer">Weiter in {seconds}</span>
}

function RevealAnswers({ state, resolved, maps, session }: Omit<RoomQuestionProps, 'check' | 'rng'>) {
  const turns = state.settings.mode === 'turns'
  const [open, setOpen] = useState(() => window.innerWidth >= 900)
  const expandable = !turns && resolved.kind !== 'place'
  const entries = state.players
    .filter(p => turns ? p.id === state.turnPlayerId : p.lastAnswer && (!expandable || open || p.id === session.me.id))
    .map(player => ({ player, detail: player.lastAnswer }))
  return (
    <>
      <AnswerBoard resolved={resolved} maps={maps} showSolution entries={entries} />
      {expandable && <button className="btn btn-glacier" aria-expanded={open} onClick={() => setOpen(!open)}>Alle Antworten</button>}
    </>
  )
}

function RoomQuestion({ session, state, check, resolved, maps, rng }: RoomQuestionProps) {
  const [joker, setJoker] = useState(false)
  const [answer, setAnswer] = useState<AnswerDetail | null>(null)
  const mine = state.players.find((p) => p.id === session.me.id)
  if (mine && (answer || mine.lastPoints !== null)) {
    return (
      <section className="question">
        <p role="status">Abgegeben</p>
        <h2 className="question-title">{questionTitle(resolved)}</h2>
        {mine.lastAnswer || answer
          ? <AnswerBoard resolved={resolved} maps={maps} entries={[{ player: mine, detail: mine.lastAnswer ?? answer }]} />
          : <p>Deine Antwort zählt schon. Warte auf die Auflösung.</p>}
      </section>
    )
  }
  const available = state.settings.jokers && mine && !mine.jokerUsed
  return (
    <>
      {available && (
        <button type="button" className="btn joker" aria-pressed={joker} onClick={() => setJoker(!joker)}>
          {joker && <Check aria-hidden size={18} />}
          Joker: doppelte Punkte
        </button>
      )}
      <QuestionView
        resolved={resolved}
        rng={rng}
        maps={maps}
        live
        deadline={session.localDeadline}
        onDraft={state.settings.mode === 'turns' ? (detail) => session.sendDraft(state.index, detail) : undefined}
        onChecked={(points, detail) => {
          check(points)
          setAnswer(detail)
          session.answer(state.index, points, detail, !!available && joker)
        }}
        onDone={() => {}}
      />
    </>
  )
}
