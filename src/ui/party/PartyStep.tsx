import { useState } from 'react'
import { clean, normalize, stakePoints } from '../../domain/party'
import type { AnswerDetail, RoomState } from '../../domain/room'
import type { RoomSession } from '../../multiplayer/session'
import { Avatar } from '../Avatar'
import { useAutoSubmit } from '../useAutoSubmit'
import { instructions } from './instructions'

interface Props {
  session: RoomSession
  state: RoomState
  category?: string
}

export function PartyStep({ session, state, category }: Props) {
  const [input, setInput] = useState('')
  const [pending, setPending] = useState('')
  const ref = state.questions[state.index]
  const [title, rule] = instructions(state)
  const mine = state.players.find(p => p.id === session.me.id)
  const stake = state.phase === 'stake'
  const estimate = ref.kind === 'estimate'
  const text = clean(input)
  const truth = ref.kind === 'bluff' && !!text && normalize(text) === normalize(String(ref.party?.answer))
  const digits = input.replace(/[ '’]/g,'')
  const ready = estimate ? !!digits && Number.isSafeInteger(Number(digits)) : !!text && !truth
  function send(detail: AnswerDetail, label: string) {
    setPending(label)
    session.answer(state.index, 0, detail)
  }
  function submit() {
    if (estimate) send({ kind: 'estimate', value: Number(digits) }, digits)
    else send({ kind: 'lie', text }, text)
  }
  const saved = mine?.lastAnswer
  const own = stake && mine?.stake != null ? mine.stake + ' Punkte'
    : saved?.kind === 'estimate' ? String(saved.value)
    : saved?.kind === 'lie' ? saved.text
    : saved?.kind === 'vote' ? state.options?.[saved.option]?.text
    : saved?.kind === 'who' ? state.players.find(p => p.id === saved.playerId)?.name : pending
  const waiting = !mine || mine.joinedLate
  useAutoSubmit(session.localDeadline, !waiting && !own && ready && state.phase === 'question' && (estimate || ref.kind === 'bluff'), submit)
  return <section className="party-step">
    <strong>{title}</strong>
    <p>{rule}</p>
    <h2 className="question-title">{stake ? category : ref.party?.prompt}</h2>
    {stake && <p>Mindestens die Hälfte richtig: Du gewinnst deinen Einsatz. Sonst ist er weg.</p>}
    {waiting ? <p role="status">Du bist bei der nächsten Frage dabei.</p>
      : own ? <p role="status" className="party-own">Abgegeben: <b>{own}</b></p>
      : stake ? <div className="party-choices">{([0,25,50,100] as const).map((share,i) => {
        const points = stakePoints(mine.score, share)
        return <button key={share} className="btn party-choice is-stake" onClick={() => {
          setPending(points + ' Punkte')
          session.stake(share)
        }}>{['Nichts','Ein Viertel','Die Hälfte','Alles'][i]} <b>{points} Punkte</b></button>
      })}</div> : state.phase === 'vote' ? state.options?.map(({ text, by },option) => {
        const disabled = by.includes(mine.id)
        return <button key={text} className="btn party-choice" disabled={disabled}
          onClick={() => send({ kind: 'vote', option }, text)}>{text}{disabled && <small>Dein Bluff</small>}</button>
      }) : ref.kind === 'who' ? <div className="party-choices">{state.players.filter(p => p.connected && !p.joinedLate).map(player =>
        <button key={player.id} className="btn party-choice" onClick={() => send({ kind: 'who', playerId: player.id },player.name)}>
          <Avatar player={player} size={28} /><span>{player.name}</span></button>)}</div>
      : <form onSubmit={e => { e.preventDefault(); if (ready) submit() }}>
        <label>{estimate ? 'Deine Schätzung' : 'Dein Bluff'}
          <span><input className="input" type="text" inputMode={estimate ? 'numeric' : 'text'}
            maxLength={estimate ? undefined : 40} value={input}
            onChange={e => setInput(estimate ? e.target.value.replace(/[^0-9 '’]/g,'') : e.target.value)} />
            {estimate && ref.party?.unit !== 'Jahr' && ref.party?.unit}</span>
        </label>
        {truth && <p role="status">Das ist die richtige Antwort. Erfinde etwas anderes.</p>}
        <button className="btn btn-gold" disabled={!ready}>Abgeben</button>
      </form>}
  </section>
}
