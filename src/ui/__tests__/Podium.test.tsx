import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { RoomState } from '../../domain/room'
import { emptyStats } from '../../domain/stats'
import { Podium } from '../Podium'
import { Finish } from '../tv/Finish'

vi.mock('../Effects', () => ({ FinishEffects: () => <span>Effekte</span> }))
const state = {
  roundId: 'test', phase: 'finished', settings: {},
  players: ['Anna', 'Ben', 'Jo'].map((name, i) => ({
    id: name, name, color: 'gold', connected: true, score: 90 - i,
    stats: { ...emptyStats, fastest: i === 1 ? 1 : 0, picked: i === 2 ? 1 : 0 },
  })),
} as RoomState

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  sessionStorage.clear()
})
const tick = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })

for (const tv of [false, true]) {
  const label = tv ? 'TV' : 'Handy'
  const view = tv ? <Finish state={state} ranks={<p>Rangliste</p>} /> :
    <Podium state={state} effects={<span>Effekte</span>}><p>Rangliste</p></Podium>

  it(label + ' zeigt Plätze, Effekte, Auszeichnungen und Rangliste der Reihe nach', () => {
    const { container } = render(view)
    const live = container.querySelector('[aria-live="polite"]')
    expect(screen.getByRole('heading', { name: 'Und auf dem Gipfel steht …' })).toBeInTheDocument()
    tick(800)
    expect(live).toHaveTextContent('Platz 3: Jo')
    expect(container).not.toHaveTextContent('Ben')
    tick(1300)
    expect(live).toHaveTextContent('Platz 2: Ben')
    expect(container).not.toHaveTextContent(/Anna|Effekte|Rangliste/)
    tick(1900)
    expect(container).not.toHaveTextContent('Anna')
    tick(300)
    expect(live).toHaveTextContent('Platz 1: Anna')
    expect(screen.getByRole('heading', { name: 'Anna steht auf dem Gipfel!' })).toBeInTheDocument()
    expect(screen.getByText('Effekte')).toBeInTheDocument()
    expect(container).not.toHaveTextContent('Schnellster Finger')
    tick(2000)
    expect(container).toHaveTextContent('Schnellster Finger')
    expect(container).not.toHaveTextContent(/Gesprächsthema|Rangliste/)
    tick(2200)
    expect(container).toHaveTextContent('Gesprächsthema')
    expect(container).not.toHaveTextContent('Rangliste')
    tick(2200)
    expect(container).toHaveTextContent('Rangliste')
  })

  it(label + ' überspringt bei reduzierter Bewegung', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    expect(render(view).container).toHaveTextContent('Rangliste')
  })

  it(label + ' wiederholt die Feier nach Neuladen nicht', () => {
    render(view).unmount()
    const { container } = render(view)
    expect(container).toHaveTextContent('Rangliste')
    expect(container).not.toHaveTextContent('Effekte')
  })
}

it('überspringt bis zur vollständigen Rangliste', () => {
  const { container } = render(<Podium state={state}>Rangliste</Podium>)
  fireEvent.click(screen.getByRole('button', { name: 'Überspringen' }))
  expect(container).toHaveTextContent(/Anna.*Gesprächsthema.*Rangliste/)
})

it('zeigt bei einer Person sofort den ersten Platz', () => {
  render(<Podium state={{ ...state, players: state.players.slice(0, 1) }}>Rangliste</Podium>)
  expect(screen.getByText('Anna steht auf dem Gipfel!')).toBeInTheDocument()
})

it('beginnt bei zwei Personen mit Platz zwei und hält die Teamwertung zurück', () => {
  const pair = { ...state, settings: { ...state.settings, teams: true },
    players: state.players.slice(0, 2).map(p => ({ ...p, roundTeam: 'Steinböcke' as const })) }
  const { container } = render(<Podium state={pair} teams={<p>Teamwertung</p>}>Rangliste</Podium>)
  tick(700)
  expect(container).toHaveTextContent('Platz 2: Ben')
  expect(container).not.toHaveTextContent(/Anna|Teamwertung|Steinböcke/)
  tick(1900)
  expect(container).toHaveTextContent('Die Steinböcke stehen auf dem Gipfel!')
  expect(container).toHaveTextContent('Teamwertung')
})
