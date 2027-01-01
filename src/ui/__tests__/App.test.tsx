import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../../App'
import { createRng } from '../../domain/random'
import { createMemoryHub } from '../../multiplayer/memory-transport'
import { createMemoryBestScores } from '../../storage/best-scores'
import { createMemoryPlayStats } from '../../storage/play-stats'
import { categoriesFixture, mapsFixture, matchFixture } from './fixtures'

function renderApp(initialRoom?: string) {
  render(
    <App
      content={{ categories: categoriesFixture, maps: mapsFixture }}
      rng={createRng(5)}
      store={createMemoryBestScores()}
      stats={createMemoryPlayStats()}
      transport={createMemoryHub().transport()}
      storage={window.localStorage}
      initialRoom={initialRoom}
    />,
  )
  return userEvent.setup()
}

async function login(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Dein Name'), 'Flavio')
  await user.click(screen.getByRole('button', { name: 'Los geht’s' }))
}

beforeEach(() => window.localStorage.clear())

describe('App', () => {
  it('fragt zuerst nach dem Namen und merkt ihn sich', async () => {
    const user = renderApp()
    await login(user)
    expect(screen.getByText('Grüezi Flavio')).toBeInTheDocument()
    expect(JSON.parse(window.localStorage.getItem('gipfeliiq.player')!).name).toBe('Flavio')
  })

  it('trainiert eine Kategorie bis zum Ergebnis', async () => {
    const user = renderApp()
    await login(user)
    await user.click(screen.getByRole('button', { name: /Weltraum/ }))
    expect(screen.getByText('Frage 1 von 1')).toBeInTheDocument()
    for (const pair of matchFixture.pairs) {
      await user.click(screen.getByRole('button', { name: `Ziel ${pair.target} 3, leer` }))
      await user.click(screen.getByRole('button', { name: `Antwort ${pair.answer}` }))
    }
    await user.click(screen.getByRole('button', { name: 'Prüfen' }))
    await user.click(screen.getByRole('button', { name: 'Weiter' }))
    expect(screen.getByRole('heading', { name: /100 Punkte/ })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: '1 von 1 Frage richtig' })).toBeInTheDocument()
    expect(screen.queryByText('Diese Fehler üben')).toBeNull()
    expect(screen.getByText('Neuer Bestwert!')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Zur Übersicht' }))
    // erscheint unter „Oft gespielt“ und in der Gruppe
    expect(screen.getAllByRole('button', { name: /Weltraum.*Bestwert 100/ })).toHaveLength(2)
  })

  it('beginnt jede Ansicht und jede Solo-Frage oben', async () => {
    const user = renderApp()
    await login(user)
    const scrollTo = vi.spyOn(window, 'scrollTo')
    await user.click(screen.getByRole('button', { name: /Gipfelsturm/ }))
    expect(scrollTo).toHaveBeenCalledWith(0, 0)
    scrollTo.mockClear()
    await user.click(screen.getByRole('button', { name: 'Runde abbrechen' }))
    expect(scrollTo).toHaveBeenCalledWith(0, 0)
    scrollTo.mockRestore()
  })

  it('erstellt einen Raum und verlässt ihn wieder', async () => {
    const user = renderApp()
    await login(user)
    await user.click(screen.getByRole('button', { name: 'Raum erstellen' }))
    await act(async () => {})
    expect(screen.getByText('Raumcode')).toBeInTheDocument()
    expect(window.location.search).toMatch(/raum=[A-Z]{4}/)
    await user.click(screen.getByRole('button', { name: 'Raum verlassen' }))
    expect(screen.getByRole('button', { name: 'Raum erstellen' })).toBeInTheDocument()
    expect(window.location.search).toBe('')
  })

  it('tritt nach dem Anmelden direkt dem Raum aus dem Link bei (ohne Startseite)', async () => {
    const user = renderApp('WXYZ')
    await user.type(screen.getByLabelText('Dein Name'), 'Flavio')
    await user.click(screen.getByRole('button', { name: 'Los geht’s' }))
    expect(screen.getByText(/Verbinde mit Raum WXYZ/)).toBeInTheDocument()
  })

  it('wählt im neuen Raum die oft gespielten Kategorien schon aus', async () => {
    const user = renderApp()
    await login(user)
    await user.click(screen.getByRole('button', { name: /Weltraum/ }))
    await user.click(screen.getByRole('button', { name: 'Runde abbrechen' }))
    await user.click(screen.getByRole('button', { name: 'Raum erstellen' }))
    await act(async () => {})
    await user.click(screen.getByRole('button', { name: 'Kategorien ändern' }))
    expect(screen.getByRole('checkbox', { name: /Weltraum/ })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: /Kantone/ })).not.toBeChecked()
  })
})

it('zeigt die Tagestour mit identischer Antwortreihenfolge trotz verschiedener Zufallsquellen', () => {
  const category = {
    ...categoriesFixture[0],
    match: Array.from({ length: 10 }, (_, i) => ({ ...matchFixture, id: String(i) })),
  }
  localStorage.setItem('gipfeliiq.player', JSON.stringify({ id: 'a', name: 'Anna', color: 'gold' }))
  function answers(seed: number) {
    const app = render(
      <App
        content={{ categories: [category], maps: mapsFixture }}
        rng={createRng(seed)}
        now={() => Date.parse('2026-12-28T12:00Z')}
        store={createMemoryBestScores()}
        stats={createMemoryPlayStats()}
        transport={createMemoryHub().transport()}
        storage={localStorage}
      />,
    )
    act(() => screen.getByRole('button', { name: /Tagestour/ }).click())
    const labels = screen.getAllByRole('button', { name: /^Antwort / }).map(button => button.textContent)
    app.unmount()
    return labels
  }
  expect(answers(7)).toEqual(answers(42))
})

it('öffnet den TV-Link ohne Anmeldung', async () => {
  history.replaceState(null, '', '?raum=ABCD&tv=1')
  try {
    renderApp('ABCD')
    expect(await screen.findByText('Vollbild')).toBeInTheDocument()
    expect(screen.queryByLabelText('Dein Name')).toBeNull()
    expect(localStorage.getItem('gipfeliiq.player')).toBeNull()
  } finally {
    history.replaceState(null, '', '/')
  }
})
