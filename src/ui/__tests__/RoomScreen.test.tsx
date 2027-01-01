/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { act, fireEvent, render, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useEffect } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { createRng } from '../../domain/random'
import type { RoomHandlers } from '../../multiplayer/transport'
import { createRoom, roomReducer } from '../../domain/room'
import { createMemoryHub } from '../../multiplayer/memory-transport'
import { RoomSession } from '../../multiplayer/session'
import { RoomScreen } from '../RoomScreen'
import { rememberQuestion, seenQuestions } from '../../storage/history'
import { EffectContext } from '../useSound'
import { categoriesFixture, mapsFixture, matchFixture, orderFixture, placeFixture } from './fixtures'

const anna = { id: 'a', name: 'Anna', color: 'gold' }
const ben = { id: 'b', name: 'Ben', color: 'rose' }

async function settle() {
  await act(async () => {
    for (let i = 0; i < 5; i++) await Promise.resolve()
  })
}

describe('RoomScreen', () => {
  it('zeigt auf dem Handy zuerst nur die eigene Antwort und spielt den Ton erst bei der Auflösung', async () => {
    const transport = createMemoryHub().transport()
    const options = { transport, code: 'ABCD', settings: { categoryIds: ['kantone'], count: 1, seconds: 30 } }
    const host = RoomSession.host({ ...options, me: anna })
    const guest = RoomSession.guest({ ...options, me: ben })
    const third = RoomSession.guest({ ...options, me: { ...ben, id: 'c', name: 'Clara' } })
    await settle()
    host.start([{ categoryId: 'kantone', kind: 'match', id: matchFixture.id }])
    await settle()
    const play = vi.fn()
    vi.stubGlobal('innerWidth', 375)
    const view = render(
      <EffectContext.Provider value={{ play, settings: { sound: true, confetti: false }, toggle() {} }}>
        <RoomScreen session={host} categories={categoriesFixture} maps={mapsFixture} rng={createRng(1)} onLeave={() => {}} />
      </EffectContext.Provider>,
    )
    try {
      const detail = { kind: 'match' as const, assignment: { Tessin: 'Chur' } }
      act(() => host.answer(0, 0, detail))
      expect(view.getByText('1 von 3 haben geantwortet')).toBeInTheDocument()
      expect(view.getByText('Es fehlen: Ben, Clara')).toBeInTheDocument()
      expect(view.getByText('Chur')).toBeInTheDocument()
      expect(play).not.toHaveBeenCalled()
      await act(async () => { guest.answer(0, 0, detail); third.answer(0, 0, detail) })
      expect(play).toHaveBeenCalledExactlyOnceWith('soft')
      expect(view.getByRole('button', { name: 'Zum Ergebnis (9 s)' })).toBeInTheDocument()
      const button = view.getByRole('button', { name: 'Alle Antworten' })
      expect(button).toHaveAttribute('aria-expanded', 'false')
      expect(view.queryByRole('columnheader', { name: 'Ben' })).toBeNull()
      expect(view.getByRole('columnheader', { name: 'Anna' })).toBeInTheDocument()
      fireEvent.click(button)
      expect(view.getByRole('columnheader', { name: 'Ben' })).toBeInTheDocument()
    } finally {
      vi.unstubAllGlobals()
      view.unmount()
      host.leave()
      guest.leave()
      third.leave()
    }
  })

  it('merkt die letzten 1200 Fragen und verträgt beschädigten Speicher', () => {
    localStorage.setItem('gipfeliiq.seen', '{')
    expect(seenQuestions()).toEqual([])
    localStorage.setItem('gipfeliiq.seen', JSON.stringify(Array.from({ length: 1200 }, (_, i) => String(i))))
    rememberQuestion('neu')
    rememberQuestion('1')
    expect(seenQuestions()).toHaveLength(1200)
    expect(seenQuestions()[0]).toBe('2')
    expect(seenQuestions().slice(-2)).toEqual(['neu', '1'])
    localStorage.removeItem('gipfeliiq.seen')
  })
  it('zeigt den Raum, auch wenn der Zustand vor dem Abonnieren ankommt', () => {
    let deliver = () => {}
    const session = RoomSession.guest({
      me: ben,
      code: 'ABCD',
      transport: {
        online: true,
        join: (code, _me, handlers) => {
          const state = createRoom(code, anna, { categoryIds: [], count: 5, seconds: 30 })
          deliver = () => handlers.onMessage({ type: 'state', state })
          return { setHost() {}, send: () => {}, leave: () => {} }
        },
      },
    })
    // Effekte früherer Geschwister laufen zuerst: Der Zustand kommt nach dem Rendern, aber vor dem Abonnieren.
    function ArrivesEarly() {
      useEffect(() => deliver(), [])
      return null
    }
    const { getByText } = render(
      <>
        <ArrivesEarly />
        <RoomScreen session={session} categories={categoriesFixture} maps={mapsFixture} rng={createRng(1)} onLeave={() => {}} />
      </>,
    )
    expect(getByText(/Warte, bis Anna startet/)).toBeInTheDocument()
  })

  it('Lobby, Start, Frage und Rangliste für Host und Gast', async () => {
    const user = userEvent.setup()
    const hub = createMemoryHub()
    const host = RoomSession.host({ transport: hub.transport(), me: anna, code: 'ABCD', settings: { categoryIds: [], count: 5, seconds: 30 } })
    const guest = RoomSession.guest({ transport: hub.transport(), me: ben, code: 'ABCD' })
    const common = { categories: categoriesFixture, maps: mapsFixture, rng: createRng(1), onLeave: () => {} }
    const { container: hostView } = render(<RoomScreen session={host} {...common} />)
    const { container: guestView } = render(<RoomScreen session={guest} {...common} />)
    await settle()

    const h = within(hostView)
    const g = within(guestView)
    expect(h.getByText('ABCD', { selector: '.lobby-code' })).toBeInTheDocument()
    expect(g.getByText('Ben (du)')).toBeInTheDocument()
    expect(g.getByText(/Warte, bis Anna startet/)).toBeInTheDocument()
    expect(h.getByRole('button', { name: 'Spiel starten' })).toBeDisabled()
    expect(h.getByText('Wähle mindestens eine Kategorie.').closest('.room-actions')).toBeTruthy()

    await user.click(h.getByRole('button', { name: 'Kategorien ändern' }))
    await user.click(h.getByRole('checkbox', { name: /Kantone/ }))
    expect(h.getByText('Spiel starten').closest('.room-actions')).toBeTruthy()
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    await user.click(h.getByRole('button', { name: 'Spiel starten' }))
    await settle()

    // Uhr und Joker stehen oben, die Lobby ist aber oft nach unten gescrollt
    expect(scrollTo).toHaveBeenCalledWith(0, 0)
    scrollTo.mockRestore()
    expect(h.getByText(/Frage 1 von 2/)).toBeInTheDocument()
    expect(g.getByText(/Frage 1 von 2/)).toBeInTheDocument()
    expect(g.getByRole('timer')).toBeInTheDocument()

    act(() => host.reveal())
    await settle()
    expect(g.getByRole('list', { name: 'Rangliste' })).toBeInTheDocument()
    expect(h.getByRole('button', { name: /^Nächste Frage/ })).toBeInTheDocument()
    expect(h.getByText('Pause').parentElement).toContainElement(h.getByRole('button', { name: 'Nächste Frage (9 s)' }))
    expect(g.getByText('Weiter in 9 s').closest('.live-bar')).toBeTruthy()
    expect(g.queryByRole('button', { name: /^Nächste Frage/ })).not.toBeInTheDocument()
    host.leave()
    guest.leave()
  })

  it('Abwechselnd: einer spielt, die anderen schauen zu, danach sehen alle die Antwort', async () => {
    const user = userEvent.setup()
    const hub = createMemoryHub()
    const host = RoomSession.host({ transport: hub.transport(), me: anna, code: 'ABCD', settings: { categoryIds: [], count: 5, seconds: 30 } })
    const guest = RoomSession.guest({ transport: hub.transport(), me: ben, code: 'ABCD' })
    const common = { categories: categoriesFixture, maps: mapsFixture, rng: createRng(1), onLeave: () => {} }
    const { container: hostView } = render(<RoomScreen session={host} {...common} />)
    const { container: guestView } = render(<RoomScreen session={guest} {...common} />)
    await settle()
    const h = within(hostView)
    const g = within(guestView)

    await user.click(h.getByRole('radio', { name: 'Abwechselnd' }))
    expect(h.getByText('Fragen pro Person')).toBeInTheDocument()
    expect(h.getByRole('radio', { name: '3' })).toBeChecked()
    await user.click(h.getByRole('button', { name: 'Kategorien ändern' }))
    await user.click(h.getByRole('checkbox', { name: /Weltraum/ }))
    await user.click(h.getByRole('button', { name: 'Spiel starten' }))
    await settle()

    expect(g.getByText('Schafft Anna das?')).toBeInTheDocument()
    await user.click(g.getByRole('button', { name: 'Nein' }))
    await settle()
    expect(await g.findByText('Dein Tipp: Nein')).toBeInTheDocument()
    // Anna ist dran, Ben schaut zu
    expect(g.getByRole('button', { name: 'Käse' })).toBeInTheDocument()
    await user.click(g.getByRole('button', { name: 'Käse' }))
    await settle()
    expect(hostView.querySelector('.reaction-feed')).toHaveTextContent('🧀 Ben')
    expect(guestView.querySelector('.reaction-feed')).toHaveTextContent('🧀 Ben')
    const status = g.getByText('Anna ist dran')
    expect(status).toHaveAttribute('role', 'status')
    expect(g.queryByRole('button', { name: 'Prüfen' })).not.toBeInTheDocument()
    const target = h.getAllByRole('button', { name: /^Ziel / })[0]
    await user.click(target)
    await user.click(h.getAllByRole('button', { name: /^Antwort / })[0])
    await settle()
    expect(g.getByRole('table', { name: 'Antworten der Spieler' })).toBeInTheDocument()

    act(() => host.reveal())
    await settle()
    expect(g.getByRole('table', { name: 'Antworten der Spieler' })).toBeInTheDocument()
    expect(g.getByText('Richtig getippt: +25 Punkte')).toBeInTheDocument()
    expect(g.getByText('+25')).toBeInTheDocument()
    expect(within(g.getByRole('table', { name: 'Antworten der Spieler' })).getByRole('columnheader', { name: 'Anna' })).toBeInTheDocument()
    host.leave()
    guest.leave()
  })
})

it('zeigt Optionen, Joker, Teamwertung und Gipfel', async () => {
  const user = userEvent.setup()
  const hub = createMemoryHub()
  const transport = hub.transport()
  const settings = { categoryIds: [categoriesFixture[0].id], seconds: 30, count: 1 }
  const host = RoomSession.host({ transport, me: anna, code: 'ABCD', settings })
  const view = render(
    <RoomScreen session={host} categories={categoriesFixture} maps={mapsFixture} rng={createRng(1)} onLeave={() => {}} />,
  )
  const h = within(view.container)
  for (const name of ['Tempo-Bonus', 'Joker', 'Teams']) {
    const option = h.getByRole('switch', { name })
    expect(option).not.toBeChecked()
    await user.click(option)
  }
  expect(h.getByRole('button', { name: 'Feuer' })).toBeInTheDocument()
  const start = h.getByRole('button', { name: 'Spiel starten' })
  expect(start).toBeDisabled()
  const guest = RoomSession.guest({ transport: hub.transport(), me: ben, code: 'ABCD' })
  await settle()
  await user.click(h.getByRole('button', { name: 'Teams mischen' }))
  await user.click(start)
  expect(h.queryByRole('button', { name: 'Feuer' })).toBeNull()
  const joker = h.getByRole('button', { name: 'Joker: doppelte Punkte' })
  await user.click(joker)
  expect(joker).toHaveAttribute('aria-pressed', 'true')
  await user.click(joker)
  expect(joker).toHaveAttribute('aria-pressed', 'false')
  await user.click(joker)
  for (const { answer, target } of matchFixture.pairs) {
    await user.click(h.getByRole('button', { name: new RegExp('^Ziel ' + target) }))
    await user.click(h.getByRole('button', { name: 'Antwort ' + answer }))
  }
  await user.click(h.getByRole('button', { name: 'Prüfen' }))
  expect(h.queryByRole('button', { name: /Joker/ })).not.toBeInTheDocument()
  expect(h.getByRole('button', { name: 'Feuer' })).toBeInTheDocument()
  expect(h.getByText('Abgegeben')).toBeInTheDocument()
  const other = render(<RoomScreen session={guest} categories={categoriesFixture} maps={mapsFixture} rng={createRng(1)} onLeave={() => {}} />)
  await settle()
  for (const screen of [view.container, other.container]) {
    expect(screen.querySelector('.answer-solution,.is-right,.is-wrong,.mark-right,.mark-wrong,.feedback')).toBeNull()
    expect(screen).not.toHaveTextContent(/Dein Joker zählt|\d+ Punkte|Lösung|von 4 richtig/)
  }
  act(() => host.reveal())
  await settle()
  expect(h.getByText(/Dein Joker zählt/)).toBeInTheDocument()
  expect(within(other.container).getByRole('table')).toHaveTextContent('Bellinzona')
  expect(h.getByText('Joker x2').closest('.board-name')).toHaveTextContent('Anna')
  expect(h.getByRole('button', { name: 'Alle Antworten' })).toHaveAttribute('aria-expanded', 'true')
  expect(h.getByRole('list', { name: 'Rangliste' })).toHaveTextContent(/Tempo .*Joker x2/)
  expect(h.getByRole('button', { name: 'Feuer' })).toBeInTheDocument()
  expect(h.getByRole('group', { name: 'Teamwertung' })).toHaveTextContent('Steinböcke')
  await user.click(h.getByRole('button', { name: /^Zum Ergebnis/ }))
  await user.click(h.getByRole('button', { name: 'Überspringen' }))
  expect(h.getByRole('button', { name: 'Feuer' })).toBeInTheDocument()
  const winner = h.getByRole('heading', { name: /Die .* stehen auf dem Gipfel!/ }).textContent
  await user.click(h.getByRole('button', { name: /wechseln/ }))
  expect(h.getByRole('button', { name: 'Neue Runde' })).toBeDisabled()
  expect(h.getByRole('heading', { name: winner! })).toBeInTheDocument()
  await user.click(h.getByRole('button', { name: /wechseln/ }))
  await user.click(h.getByRole('button', { name: 'Neue Runde' }))
  act(() => host.reveal())
  await user.click(h.getByRole('button', { name: /^Zum Ergebnis/ }))
  await user.click(h.getByRole('button', { name: 'Überspringen' }))
  expect(h.getByRole('heading', { name: 'Beide Teams stehen auf dem Gipfel!' })).toBeInTheDocument()
  expect(h.getByText('Neue Runde').closest('.room-actions')).toBeTruthy()
  await user.click(h.getByText('Andere Kategorien'))
  await settle()
  expect(guest.state?.phase).toBe('lobby')
  expect(h.getByText('Kategorien ändern')).toHaveAttribute('aria-expanded', 'false')
  host.leave()
  guest.leave()
})

it('zeigt Gästen die Optionen und den Joker nur im eigenen Zug', async () => {
  const hub = createMemoryHub()
  const settings = { categoryIds: ['kantone'], count: 2, seconds: 30, mode: 'turns' as const, jokers: true, teams: true }
  const host = RoomSession.host({ transport: hub.transport(), me: anna, code: 'ABCD', settings })
  const guest = RoomSession.guest({ transport: hub.transport(), me: ben, code: 'ABCD' })
  const view = render(
    <RoomScreen session={guest} categories={categoriesFixture} maps={mapsFixture} rng={createRng(1)} onLeave={() => {}} />,
  )
  const g = within(view.container)
  await settle()
  expect(g.queryByRole('switch')).not.toBeInTheDocument()
  expect(g.getByText('Joker')).toBeInTheDocument()
  expect(g.getByRole('heading', { name: 'Murmeltiere (1)' })).toBeInTheDocument()
  const ref = { categoryId: 'kantone', kind: 'match' as const, id: matchFixture.id }
  host.start([ref, ref])
  await settle()
  expect(g.queryByRole('button', { name: /Joker/ })).not.toBeInTheDocument()
  host.reveal()
  host.next()
  await settle()
  expect(g.getByRole('button', { name: /Joker/ })).toBeInTheDocument()
  host.leave()
  guest.leave()
})

function remote() {
  let events!: RoomHandlers
  const session = RoomSession.guest({ me: ben, code: 'ABCD',
    transport: { online: true, join(_, __, handlers) {
      events = handlers
      return { setHost() {}, send() {}, leave() {} }
    } } })
  const view = render(<RoomScreen session={session} categories={categoriesFixture} maps={mapsFixture} rng={createRng(1)} onLeave={() => {}} />)
  const lobby = createRoom('ABCD', anna, { categoryIds: [], count: 1, seconds: 30 })
  const state = roomReducer(roomReducer(lobby, { type: 'join', player: ben }), {
    type: 'start', now: Date.now() - 60000, questions: [{ categoryId: 'kantone', kind: 'match', id: 'unknown' }],
  })
  return { session, events, state, view }
}

it('zeigt Verbindungsprobleme und öffnet den Raum auch nach der Wartezeit', () => {
  vi.useFakeTimers()
  try {
    const { events, state, view, session } = remote()
    act(() => events.onStatus(false))
    expect(view.getByText('Verbindung unterbrochen. Wir verbinden dich neu.')).toHaveAttribute('role', 'status')
    act(() => {
      events.onStatus(true)
      events.onPresence([anna, ben])
      vi.advanceTimersByTime(8000)
    })
    expect(view.queryByText(/Verbindung unterbrochen/)).toBeNull()
    expect(view.getByText('Der Host ist gerade nicht da. Wir warten weiter.')).toBeInTheDocument()
    act(() => events.onMessage({ type: 'state', state }))
    expect(view.getByText(/Diese Frage fehlt/)).toBeInTheDocument()
    session.leave()
  } finally { vi.useRealTimers() }
})

it('zeigt trotz 60 Sekunden Zeitversatz die Restzeit des Hosts', () => {
  const { events, state, view, session } = remote()
  act(() => events.onMessage({ type: 'state', state, sentAt: state.deadline! - 30000 }))
  expect(view.getByRole('timer')).toHaveAccessibleName('Noch 30 Sekunden')
  session.leave()
})

it('meldet verlorene Antworten und fokussiert die Überschrift der Auflösung', () => {
  const { events, state, view, session } = remote()
  act(() => events.onMessage({ type: 'state', state }))
  session.answer(0, 80)
  act(() => events.onMessage({ type: 'state', state: roomReducer(state, { type: 'reveal' }) }))
  expect(view.getByText('Deine Antwort kam nicht rechtzeitig an.')).toBeInTheDocument()
  expect(view.getByRole('heading', { name: 'Zwischenstand' })).toHaveFocus()
  session.leave()
})

it('aktualisiert dieselbe Statuszeile beim Zugwechsel', () => {
  const { session, events, state, view } = remote()
  const first = { ...state, settings: { ...state.settings, mode: 'turns' as const },
    questions: [...state.questions, ...state.questions], turnPlayerId: anna.id }
  act(() => events.onMessage({ type: 'state', state: first }))
  const status = view.getByText('Anna ist dran')
  const reveal = roomReducer(first, { type: 'reveal' })
  act(() => events.onMessage({ type: 'state', state: reveal }))
  act(() => events.onMessage({ type: 'state', state: roomReducer(reveal, { type: 'next', now: Date.now() }) }))
  expect(view.getByText('Du bist dran')).toBe(status)
  session.leave()
})

it('deckt beim Aufwachen sofort auf, erneuert die Sperre und gibt sie beim Verlassen frei', async () => {
  const release = vi.fn()
  const first = { release, released: false }
  const request = vi.fn().mockResolvedValueOnce(first).mockResolvedValue({ release, released: false })
  Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request } })
  let now = Date.now()
  const session = RoomSession.host({ transport: createMemoryHub().transport(), code: 'ABCD', me: ben,
    now: () => now, settings: { count: 1, seconds: 30, categoryIds: ['kantone'] } })
  session.start([{ categoryId: 'kantone', id: matchFixture.id, kind: 'match' }])
  const view = render(<RoomScreen session={session} categories={categoriesFixture} maps={mapsFixture} rng={createRng(1)} onLeave={() => {}} />)
  await settle()
  first.released = true
  now += 32000
  fireEvent(document, new Event('visibilitychange'))
  await settle()
  view.unmount()
  Reflect.deleteProperty(navigator, 'wakeLock')
  session.disconnect()
  expect(session.state?.phase).toBe('reveal')
  expect(request).toHaveBeenCalledWith('screen')
  expect(request).toHaveBeenCalledTimes(2)
  expect(release).toHaveBeenCalled()
})

it('lässt unbestätigte Tipps wiederholen und schliesst nach der halben Zeit', () => {
  vi.useFakeTimers()
  try {
    const { session, events, state, view } = remote()
    const bet = vi.spyOn(session, 'bet')
    act(() => events.onMessage({ type: 'state', state: {
      ...state, settings: { ...state.settings, mode: 'turns' }, turnPlayerId: anna.id, deadline: Date.now() + 30000,
    } }))
    fireEvent.click(view.getByText('Ja'))
    fireEvent.click(view.getByText('Ja'))
    expect(bet).toHaveBeenCalledTimes(2)
    act(() => vi.advanceTimersByTime(15000))
    expect(view.queryByText('Ja')).toBeNull()
    expect(view.getByText('Keine Wetten mehr')).toBeInTheDocument()
    session.leave()
  } finally { vi.useRealTimers() }
})

it('hält die Startleiste unten und passt Fragezahl und Weg an die Verbindung an', async () => {
  const transport = createMemoryHub().transport()
  const category = { ...categoriesFixture[0], match: Array(20).fill(matchFixture) }
  const settings = { categoryIds: [category.id], count: 5, seconds: 30, mode: 'turns' as const }
  const host = RoomSession.host({ transport, me: anna, code: 'ABCD', settings })
  const guest = RoomSession.guest({ transport, me: ben, code: 'ABCD' })
  const view = render(<RoomScreen session={host} categories={[category]} maps={mapsFixture} rng={createRng(1)} onLeave={() => {}} />)
  await settle()
  const bar = view.getByText('Spiel starten').closest('.room-actions')!
  expect(bar).toContainElement(view.getByRole('group', { name: 'Reaktionen' }))
  const styles = readFileSync('src/index.css', 'utf8')
  const rule = styles.split('.room-actions {')[1]?.split('}')[0]
  expect(rule).toContain('position: sticky')
  expect(rule).toContain('bottom: 0')
  expect(rule).toContain('env(safe-area-inset-bottom)')
  expect(view.getByText('Wer zuschaut, tippt mit: +25 Punkte.')).toBeInTheDocument()
  fireEvent.click(view.getByRole('radio', { name: '8' }))
  fireEvent.click(view.getByText('Spiel starten'))
  expect(host.state?.questions).toHaveLength(16)
  expect(view.getByText('Frage 1 von 16')).toBeInTheDocument()
  guest.leave()
  await settle()
  expect(view.getByText('Frage 1 von 8')).toBeInTheDocument()
  expect(view.container.querySelectorAll('.trail-step')).toHaveLength(8)
  host.leave()
})

it('fragt vor dem Verlassen und nennt den Nachfolger', async () => {
  const options = { transport: createMemoryHub().transport(), code: 'ABCD' }
  const host = RoomSession.host({ ...options, me: anna, settings: { categoryIds: [], count: 1, seconds: 30 } })
  const guest = RoomSession.guest({ ...options, me: ben })
  await settle()
  const leave = vi.fn()
  for (const session of [guest, host]) {
    const view = render(<RoomScreen session={session} categories={categoriesFixture} maps={mapsFixture} rng={createRng(1)} onLeave={leave} />)
    const open = view.getByText('Raum verlassen')
    fireEvent.click(open)
    const dialog = view.getByRole('dialog', { name: 'Raum verlassen?' })
    expect(dialog).toHaveTextContent(session.isHost ? 'Ben übernimmt den Raum.' : 'Deine Punkte bleiben.')
    expect(view.getByText('Bleiben')).toHaveFocus()
    fireEvent.click(view.getByText('Bleiben'))
    expect(dialog).not.toHaveAttribute('open')
    fireEvent.click(open)
    fireEvent.keyDown(dialog, { key: 'Escape' })
    expect(dialog).not.toHaveAttribute('open')
    expect(leave).not.toHaveBeenCalled()
    fireEvent.click(open)
    fireEvent.click(view.getByText('Verlassen'))
    expect(leave).toHaveBeenCalledOnce()
    leave.mockClear()
    view.unmount()
  }
  guest.leave()
  await settle()
  const view = render(<RoomScreen session={host} categories={categoriesFixture} maps={mapsFixture} rng={createRng(1)} onLeave={leave} />)
  fireEvent.click(view.getByText('Raum verlassen'))
  expect(leave).toHaveBeenCalledOnce()
  host.leave()
})

it.each(['match', 'order', 'place'] as const)('gibt %s nur nach Bearbeitung automatisch ab', async kind => {
  vi.useFakeTimers()
  const host = RoomSession.host({ code: 'ABCD', me: anna, transport: createMemoryHub().transport(),
    settings: { count: 2, seconds: 30, categoryIds: ['kantone', 'berge'] } })
  const q = { kind, categoryId: kind === 'match' ? 'kantone' : 'berge',
    id: { match: matchFixture, order: orderFixture, place: placeFixture }[kind].id }
  host.start([q, q])
  const view = render(<RoomScreen session={host} categories={categoriesFixture} maps={mapsFixture} rng={createRng(1)} onLeave={() => {}} />)
  try {
    act(() => vi.advanceTimersByTime(30000))
    expect(host.state?.players[0].lastPoints).toBeNull()
    act(() => { host.reveal(); host.next() })
    if (kind === 'match') fireEvent.click(view.getAllByRole('button', { name: /^Antwort / })[0])
    if (kind === 'order') fireEvent.click(view.getAllByLabelText(/nach unten/)[0])
    if (kind === 'place') fireEvent.keyDown(view.getByRole('application'), { key: 'Enter' })
    act(() => vi.advanceTimersByTime(29999))
    expect(host.state?.players[0].lastAnswer?.kind).toBe(kind)
  } finally {
    host.disconnect()
    vi.useRealTimers()
  }
})

it('zeigt drei fehlende Namen, erlaubt Auflösen ab der Hälfte und überspringt leere Antworten', async () => {
  const options = { transport: createMemoryHub().transport(), code: 'ABCD' }
  const host = RoomSession.host({ ...options, me: anna, settings: { count: 1, seconds: 30, categoryIds: ['kantone'] } })
  const guests = ['B', 'C', 'D', 'E', 'F'].map(id => RoomSession.guest({ ...options, me: { ...ben, id, name: id } }))
  await settle()
  host.start([{ kind: 'match', categoryId: 'kantone', id: matchFixture.id }])
  await settle()
  const view = render(<RoomScreen session={host} categories={categoriesFixture} maps={mapsFixture} rng={createRng(1)} onLeave={() => {}} />)
  const detail = { kind: 'match' as const, assignment: { Tessin: 'Chur' } }
  act(() => host.answer(0, 0, detail))
  expect(view.getByText('Es fehlen: B, C, D und 2 weitere')).toBeInTheDocument()
  expect(view.queryByText('Jetzt auflösen')).toBeNull()
  await act(async () => { guests[0].answer(0, 0, detail); guests[1].answer(0, 0, detail) })
  fireEvent.click(view.getByText('Jetzt auflösen'))
  expect(view.queryByRole('columnheader', { name: 'D' })).toBeNull()
  expect(view.getByRole('columnheader', { name: 'B' })).toBeInTheDocument()
  expect(view.getByRole('list', { name: 'Rangliste' }).children).toHaveLength(6)
  const phone = readFileSync('src/index.css', 'utf8').split('@media (max-width: 600px)').at(-1)!
  expect(phone).toMatch(/\.board-row \{[^}]*min-height: 48px/)
  expect(phone).toMatch(/\.reveal \{[^}]*padding: 12px/)
  expect(phone).toMatch(/\.board-label \{[^}]*white-space: nowrap/)
  host.disconnect()
  guests.forEach(g => g.disconnect())
})

it('zeigt den Hostwechsel für vier Sekunden und behält die angefangene Antwort', async () => {
  vi.useFakeTimers()
  const options = { transport: createMemoryHub().transport(), code: 'ABCD' }
  const host = RoomSession.host({ ...options, me: anna, settings: { count: 1, seconds: 30, categoryIds: ['kantone'] } })
  const guest = RoomSession.guest({ ...options, me: ben })
  await settle()
  host.start([{ kind: 'match', categoryId: 'kantone', id: matchFixture.id }])
  await settle()
  const view = render(<RoomScreen session={guest} categories={categoriesFixture} maps={mapsFixture} rng={createRng(1)} onLeave={() => {}} />)
  try {
    const answer = view.getAllByRole('button', { name: /^Antwort / })[0]
    fireEvent.click(answer)
    host.disconnect()
    await settle()
    expect(view.getByRole('alert')).toHaveTextContent('Der Host ist weg. Gleich übernimmt jemand anderes.')
    await act(async () => vi.advanceTimersByTimeAsync(8000))
    expect(view.getByText('Du führst jetzt das Spiel.')).toHaveAttribute('role', 'status')
    expect(answer).toBeDisabled()
    act(() => vi.advanceTimersByTime(4000))
    expect(view.queryByText('Du führst jetzt das Spiel.')).toBeNull()
  } finally {
    guest.disconnect()
    vi.useRealTimers()
  }
})
