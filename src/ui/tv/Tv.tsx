import { Check } from 'lucide-react'
import { useCallback, useContext, useEffect, useState, useSyncExternalStore } from 'react'
import type { Content } from '../../App'
import { isParty } from '../../domain/party'
import { instructions } from '../party/instructions'
import { Results, StakeResult } from '../party/Results'
import { stepSeconds, ranking, teamNames, teamScores, type RoomState } from '../../domain/room'
import { resolveQuestion } from '../../domain/pick'
import { RoomSession } from '../../multiplayer/session'
import type { RoomTransport } from '../../multiplayer/transport'
import { FinishEffects, SoundButton } from '../Effects'
import { EffectContext } from '../useSound'
import { usePlayScreen } from '../usePlayScreen'
import { RoomReactions } from '../RoomReactions'
import { Avatar } from '../Avatar'
import QrCode from '../QrCode'
import { Board } from './Board'
import './tv.css'

export default function Tv({ code, transport, content }: { code: string, transport: RoomTransport, content: Content }) {
  const [session, setSession] = useState<RoomSession>()
  usePlayScreen(true)
  const connect = useCallback((node: HTMLElement | null) => {
    if (!node) return
    const room = RoomSession.watch({ code, transport })
    setSession(room)
    return () => room.disconnect()
  }, [code, transport])
  return <div ref={connect}>{session && <Screen session={session} content={content} />}</div>
}

function Screen({ session, content }: { session: RoomSession, content: Content }) {
  useSyncExternalStore(fn => session.subscribe(fn), () => session.revision)
  const [full, setFull] = useState(!!document.fullscreenElement)
  const [silent, setSilent] = useState(true)
  const { settings, play } = useContext(EffectContext)
  const state = session.state
  const bubble = session.bubbles.at(-1)?.id
  useEffect(() => {
    if (bubble) play('reaction')
  }, [bubble, play])
  useEffect(() => {
    const change = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', change)
    return () => document.removeEventListener('fullscreenchange', change)
  }, [])
  return <main className="tv" onPointerDown={() => setSilent(false)} onKeyDown={() => setSilent(false)}>
    <header>
      <span className="logo">gipfeli<span className="logo-iq">IQ</span></span>
      {state && state.phase !== 'lobby' && <span className="tv-code">Raum <b>{state.code}</b></span>}
      {!session.online && <span role="status">Verbindung unterbrochen. Wir verbinden dich neu.</span>}
      {silent && settings.sound && <span>Tippe einmal für Ton</span>}
      <SoundButton />
      {!full && <button className="btn btn-ghost" onClick={() => document.documentElement.requestFullscreen?.().catch(() => {})}>Vollbild</button>}
    </header>
    {state ? <section className="tv-phase" key={state.phase + state.index}>
      {state.phase === 'lobby' ? <Lobby state={state} content={content} /> :
        state.phase === 'finished' ? <Finish state={state} /> :
          <Question state={state} session={session} content={content} />}
    </section> : <Waiting />}
    <RoomReactions session={session} />
  </main>
}

function Waiting() {
  const [missing, setMissing] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setMissing(true), 8000)
    return () => clearTimeout(timer)
  }, [])
  return missing ? <form onSubmit={e => {
    e.preventDefault()
    location.assign('?raum=' + String(new FormData(e.currentTarget).get('raum')).toUpperCase() + '&tv=1')
  }}>
    <h1>Raum nicht gefunden</h1>
    <input className="input" name="raum" aria-label="Raumcode" required pattern="[A-Za-z]{4}" maxLength={4} />
    <button className="btn btn-glacier">Als TV-Bildschirm öffnen</button>
  </form> : <p>Verbinde mit dem Raum …</p>
}

function Lobby({ state, content }: { state: RoomState, content: Content }) {
  const link = location.origin + location.pathname + '?raum=' + state.code
  const chosen = content.categories.filter(c => state.settings.categoryIds.includes(c.id))
  return <>
    <div className="tv-join">
      <QrCode link={link} />
      <div>
        <h1>Scanne und spiel mit</h1>
        <p>Oder öffne {link.split('?')[0].replace(/^https?:\/\//, '')} und gib den Code ein:</p>
        <strong>{state.code}</strong>
      </div>
    </div>
    <Players state={state} />
    <div className="tv-topics">{chosen.slice(0, 8).map(c => <span key={c.id}>{c.name}</span>)}
      {chosen.length > 8 && <span>und {chosen.length - 8} weitere</span>}</div>
  </>
}

function Players({ state }: { state: RoomState }) {
  const connected = state.players.filter(p => p.connected)
  return <div className="tv-chips">
    {connected.map(p => <span key={p.id} className={p.lastPoints != null ? 'done' : ''}>
      <Avatar player={p} size="4.4vh" />
      <span>{p.name}</span>
      {p.lastPoints != null && <Check aria-label="hat geantwortet" />}
    </span>)}
  </div>
}

function Clock({ deadline, total, reveal }: { deadline: number | null, total: number, reveal: boolean }) {
  const [now, setNow] = useState(Date.now)
  const { play } = useContext(EffectContext)
  const seconds = deadline === null ? null : Math.max(0, Math.ceil((deadline - now) / 1000))
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    if (!reveal && seconds && seconds <= 5) play('tick')
  }, [seconds, reveal, play])
  return deadline !== null && <>
    <span className="tv-bar" style={{ transform: `scaleX(${Math.max(0, Math.min(1, (deadline - now) / total))})` }} />
    <strong role="timer" className={!reveal && seconds! <= 5 ? 'is-urgent' : ''}>{reveal && 'Weiter in '}{seconds} s</strong>
  </>
}

function Teams({ state }: { state: RoomState }) {
  const scores = teamScores(state)
  return state.settings.teams && <div aria-label="Teamwertung" className="tv-teams">{teamNames.map((name,i) =>
    <span key={name}>{name} <b>{scores[i]}</b> </span>)}</div>
}

// Lange Namen und viele Stimmen können eine einzelne Karte füllen.
function fitCards(stage: HTMLDivElement | null) {
  if (!stage || typeof ResizeObserver === 'undefined') return
  const cards = stage.querySelectorAll<HTMLElement>('.tv-options > div, .party-results > div')
  const observer = new ResizeObserver(() => {
    for (const card of cards) {
      card.style.removeProperty('font-size')
      let size = parseFloat(getComputedStyle(card).fontSize)
      while (size > 8 && (card.scrollHeight > card.clientHeight || card.scrollWidth > card.clientWidth)) {
        card.style.fontSize = --size + 'px'
      }
    }
  })
  cards.forEach(card => observer.observe(card))
  return () => observer.disconnect()
}

function Question({ state, session, content }: { state: RoomState, session: RoomSession, content: Content }) {
  const ref = state.questions[state.index]
  const resolved = isParty(ref) ? null : resolveQuestion(content.categories, ref)
  const reveal = state.phase === 'reveal'
  const connected = state.players.filter(p => p.connected && !p.joinedLate)
  const turn = state.players.find(p => p.id === state.turnPlayerId)
  const { play } = useContext(EffectContext)
  useEffect(() => {
    if (reveal) play('good')
  }, [reveal, play])
  const stake = state.phase === 'stake'
  const special = stake || isParty(ref)
  const [label, rule] = instructions(state)
  if (!resolved && !special) return <p>Frage nicht verfügbar</p>
  return <>
    <div className={`tv-info${reveal ? ' is-reveal' : ''}`}>
      {reveal ? 'Lösung' : special ? label : resolved?.category.name}
      {!reveal && !turn && <span>{connected.filter(p => p.lastPoints !== null).length} von {connected.length} haben geantwortet</span>}
      <Teams state={state} />
      <Clock deadline={reveal ? session.localNextAt : session.localDeadline} reveal={reveal}
        total={reveal ? connected.length >= 5 ? 12000 : 9000 : stepSeconds(state) * 1000} />
    </div>
    {!reveal && turn && <strong className="tv-turn">{turn.name} ist dran</strong>}
    {special && !reveal && <p>{stake ? resolved?.category.name : rule}</p>}
    <h1 className={special ? 'tv-party-title' : undefined}>{stake ? 'Alle setzen geheim ihre Punkte' : ref.party?.prompt ??
      (resolved?.kind === 'place' ? 'Wo liegt «' + resolved.question.name + '»?' : resolved?.question.prompt)}</h1>
    <div className="tv-stage" ref={special ? fitCards : undefined}>
      {special ? reveal ? <Results state={state} /> : <div className="tv-options">
        {state.phase === 'vote' && state.options?.map(o => <div key={o.text}>{o.text}</div>)}
        {ref.kind === 'who' && connected.filter(p => !p.joinedLate).map(p => <div key={p.id}>{p.name}</div>)}
      </div> : resolved && <Board resolved={resolved} maps={content.maps} state={state} turn={turn} draft={session.draft} />}
      {reveal && <Ranks state={state} />}
    </div>
    {!reveal && <Players state={state} />}
  </>
}

function Ranks({ state }: { state: RoomState }) {
  const sorted = ranking(state)
  const previous = state.phase === 'finished' ? sorted : ranking({
    ...state, players: state.players.map(p => ({ ...p, score: p.score - (p.lastPoints ?? 0) - (p.stakeWon ? 1 : -1) * (p.stake ?? 0) })),
  })
  return <aside className="tv-ranks">
    <strong>Rangliste</strong>
    {sorted.map((p,i) => {
      const before = previous.findIndex(player => player.id === p.id)
      return <div key={p.id} style={{ '--shift': (before - i) * 100 + '%' } as React.CSSProperties}>
        <em>{i + 1}</em><Avatar player={p} size="4vh" /><span>{p.name}</span>
        {state.phase === 'reveal' && <small>+{p.lastPoints ?? 0}<StakeResult player={p} /></small>}<b>{p.score}</b>
      </div>
    })}
  </aside>
}

function Finish({ state }: { state: RoomState }) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 6000)
    return () => clearTimeout(timer)
  }, [])
  return <>
    <Teams state={state} />
    <div className="tv-stage">
      <div aria-label="Podest" className="tv-podium">
        {ranking(state).slice(0, 3).map((p,i) =>
          <div key={p.id}><Avatar player={p} size="9vh" /><span>{p.name}</span><strong>{i + 1}<b>{p.score}</b></strong></div>)}
      </div>
      {ready && <Ranks state={state} />}
    </div>
    {ready && <FinishEffects won />}
    <p>Der Host startet die nächste Runde.</p>
  </>
}
