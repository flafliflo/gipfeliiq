import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { App } from '../../App'
import { createRng } from '../../domain/random'
import { createMemoryHub } from '../../multiplayer/memory-transport'
import { createMemoryBestScores } from '../../storage/best-scores'
import { createMemoryPlayStats } from '../../storage/play-stats'
import { categoriesFixture, mapsFixture, matchFixture } from './fixtures'
import { share } from '../share'

const categories = [{
  ...categoriesFixture[0],
  match: Array.from({ length: 12 }, (_, index) => ({ ...matchFixture, id: String(index) })),
}]

vi.mock('../QuestionView', () => ({
  QuestionView: ({ onChecked, onDone }: { onChecked: (points: number) => void; onDone: () => void }) => (
    <>
      {[49, 50, 100].map((points) => (
        <button key={points} onClick={() => onChecked(points)}>{points} geben</button>
      ))}
      <button onClick={() => onDone()}>Weiter</button>
    </>
  ),
}))

function start() {
  return render(
    <App
      content={{ categories, maps: mapsFixture }}
      rng={createRng(3)}
      store={createMemoryBestScores()}
      stats={createMemoryPlayStats()}
      transport={createMemoryHub().transport()}
      storage={localStorage}
    />,
  )
}

function click(name: RegExp) {
  fireEvent.click(screen.getByRole('button', { name }))
}

beforeEach(() => {
  localStorage.clear()
  localStorage.setItem('gipfeliiq.player', JSON.stringify({ id: 'a', name: 'Anna', color: 'gold' }))
})

afterEach(() => {
  vi.useRealTimers()
})

it('setzt nach Neuladen fort und öffnet danach nur das Ergebnis', () => {
  const app = start()
  click(/Tagestour/)
  click(/100 geben/)
  app.unmount()
  start()
  click(/Tagestour.*Weiter bei Frage 2/)
  for (let i = 1; i < 10; i++) {
    click(/100 geben/)
    click(/Weiter/)
  }
  expect(screen.getByText('+90 Höhenmeter')).toBeInTheDocument()
  expect(screen.getByText('Basel erreicht')).toBeInTheDocument()
  expect(screen.getByText('Makellos')).toBeInTheDocument()
  click(/Zur Übersicht/)
  click(/Tagestour.*Heute: 1000 Punkte.*Serie: 1 Tag/)
  expect(screen.getByRole('heading', { name: /1000 Punkte/ })).toBeInTheDocument()
  expect(screen.queryByText('+90 Höhenmeter')).toBeNull()
  expect(screen.queryByText(/Nochmal/)).toBeNull()
})

it('verliert drei Leben und übt die offenen Fragen', () => {
  localStorage.setItem('gipfeliiq.mistakes', JSON.stringify([{ categoryId: 'alt', kind: 'match', id: 'weg' }]))
  start()
  expect(screen.getByRole('button', { name: /Fehler üben/ })).toBeDisabled()
  expect(JSON.parse(localStorage.getItem('gipfeliiq.mistakes')!)).toEqual([])
  click(/Gipfelsturm/)
  click(/50 geben/)
  click(/Weiter/)
  for (let i = 2; i >= 0; i--) {
    click(/49 geben/)
    expect(screen.getByText(new RegExp('Noch ' + i + ' Leben'))).toBeInTheDocument()
    click(/Weiter/)
  }
  expect(screen.getByRole('heading', { name: /1 Frage gelöst/ })).toBeInTheDocument()
  expect(screen.getByText('Neuer Bestwert!')).toBeInTheDocument()
  click(/Zur Übersicht/)
  click(/Fehler üben.*4 offene/)
  click(/100 geben/)
  click(/Runde abbrechen/)
  expect(screen.getByRole('button', { name: /Fehler üben.*3 offene/ })).toBeEnabled()
})

it('pausiert Blitz im Feedback und zählt die abgelaufene Frage als Fehler', () => {
  vi.useFakeTimers()
  start()
  click(/Blitz/)
  act(() => vi.advanceTimersByTime(80000))
  click(/100 geben/)
  act(() => vi.advanceTimersByTime(100000))
  expect(screen.getByRole('timer', { name: 'Noch 10 Sekunden' })).toBeInTheDocument()
  click(/Weiter/)
  act(() => vi.advanceTimersByTime(10000))
  expect(screen.getByRole('heading', { name: /100 Punkte/ })).toBeInTheDocument()
  click(/Zur Übersicht/)
  expect(screen.getByRole('button', { name: /Fehler üben.*1 offene/ })).toBeEnabled()
})

it('kopiert bei Fehler, respektiert Abbruch und meldet fehlende Zwischenablage', async () => {
  const writeText = vi.fn()
  const api = { share: vi.fn().mockRejectedValue(Error()), clipboard: { writeText } }
  expect(await share('Tour', api)).toBe('Kopiert')
  expect(writeText).toHaveBeenCalledWith('Tour')
  api.share.mockRejectedValue({ name: 'AbortError' })
  expect(await share('Tour', api)).toBe('')
  expect(writeText).toHaveBeenCalledTimes(1)
  expect(await share('Tour', {})).toMatch(/nicht/)
})

it('schliesst die laufende Tour nach Mitternacht für den Vortag ab', () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-31T22:59Z'))
  start()
  click(/Tagestour/)
  vi.setSystemTime(new Date('2026-12-31T23:01Z'))
  for (let i = 0; i < 10; i++) {
    click(/100 geben/)
    click(/Weiter/)
  }
  expect(screen.getByText(/31.12.2026/)).toBeInTheDocument()
  click(/Zur Übersicht/)
  click(/Tagestour.*Heute offen.*Serie: 1 Tag/)
  expect(screen.getByText('Frage 1 von 10')).toBeInTheDocument()
})

it.each(['Blitz', 'Gipfelsturm'])('behandelt den Bestwert bei Abbruch von %s', (mode) => {
  start()
  click(new RegExp(mode))
  click(/50 geben/)
  click(/Runde abbrechen/)
  expect(screen.getByRole('button', { name: new RegExp(mode + (mode === 'Blitz' ? '.*Noch kein Bestwert' : '.*Bestwert: 1 gelöst')) })).toBeEnabled()
  expect(screen.getByRole('button', { name: /Fehler üben.*1 offene/ })).toBeEnabled()
})

it('wertet verspätetes Prüfen auch vor dem nächsten Timeraufruf mit null', () => {
  vi.useFakeTimers()
  start()
  click(/Blitz/)
  vi.setSystemTime(Date.now() + 91000)
  click(/100 geben/)
  expect(screen.getByRole('heading', { name: '0 Punkte' })).toBeInTheDocument()
})

it('behält Höhenmeter bei Abbruch und öffnet den Weg mit offenen Abzeichen', () => {
  start()
  click(/Kantone/)
  click(/49 geben/)
  click(/Runde abbrechen/)
  click(/Dein Weg.*197 m.*Noch 63 m bis Basel/)
  expect(screen.getByRole('heading', { name: 'Dein Weg' })).toBeInTheDocument()
  expect(screen.getByRole('article', { name: 'Erste Tour' })).toHaveTextContent('Noch offen')
  click(/Zur Übersicht/)
  click(/Blitz/)
  for (let index = 0; index < 7; index++) {
    click(/100 geben/)
    click(/Weiter/)
  }
  click(/Runde abbrechen/)
  click(/Dein Weg.*267 m/)
  expect(screen.getByText("1'560 m")).toBeInTheDocument()
  expect(screen.getAllByRole('article')).toHaveLength(15)
  expect(screen.getByRole('article', { name: 'Seilschaft' })).toHaveTextContent('Noch offen')
  expect(screen.getByRole('article', { name: 'Lauf' })).toHaveTextContent(/\d{2}\.\d{2}\.\d{4}/)
  expect(screen.getByRole('article', { name: 'Makellos' })).toHaveTextContent('Noch offen')
})

it('zeigt nach mehreren Antworten genau eine aktuelle Blitzzeit', () => {
  vi.useFakeTimers()
  start()
  click(/Blitz/)
  for (let i = 1; i <= 4; i++) {
    act(() => vi.advanceTimersByTime(1000))
    click(/100 geben/)
    click(/Weiter/)
    expect(screen.getByRole('timer')).toHaveAccessibleName('Noch ' + (90 - i) + ' Sekunden')
  }
})

it('übt nur die Fehler dieser Runde', () => {
  const previous = categories[0].match.map(({ id }) => ({ categoryId: 'kantone', kind: 'match', id }))
  localStorage.setItem('gipfeliiq.mistakes', JSON.stringify(previous))
  start()
  click(/Tagestour/)
  for (let i = 0; i < 10; i++) {
    click(i === 0 ? /49 geben/ : i === 1 ? /50 geben/ : /100 geben/)
    click(/Weiter/)
  }
  const fields = screen.getByRole('img', { name: '8 von 10 Fragen richtig' }).children
  expect(fields).toHaveLength(10)
  expect(fields[0].className).toBe('')
  expect(fields[1]).toHaveClass('partial')
  expect(fields[2]).toHaveClass('full')
  const queue = () => JSON.parse(localStorage.getItem('gipfeliiq.mistakes')!)
  const older = queue().slice(0, 2)
  expect(queue()).toHaveLength(4)
  click(/Diese Fehler üben/)
  expect(screen.getByText('Frage 1 von 2')).toBeInTheDocument()
  for (let i = 0; i < 2; i++) {
    click(/100 geben/)
    click(/Weiter/)
  }
  expect(screen.queryByText('Diese Fehler üben')).toBeNull()
  expect(queue()).toEqual(older)
})
