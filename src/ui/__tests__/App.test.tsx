import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { App } from '../../App'
import { createRng } from '../../domain/random'
import { createMemoryBestScores } from '../../storage/best-scores'
import { matchFixture, orderFixture, outlineFixture, placeFixture } from './fixtures'

function renderApp() {
  render(
    <App
      content={{ match: [matchFixture], map: [placeFixture], order: [orderFixture], outline: outlineFixture, lakes: [] }}
      rng={createRng(5)}
      store={createMemoryBestScores()}
    />,
  )
  return userEvent.setup()
}

describe('App', () => {
  it('zeigt die drei Modi als Wegweiser', () => {
    renderApp()
    expect(screen.getByRole('button', { name: /Zuordnen/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Karte/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Reihenfolge/ })).toBeInTheDocument()
  })

  it('spielt eine Runde durch und zeigt das Ergebnis mit neuem Bestwert', async () => {
    const user = renderApp()
    await user.click(screen.getByRole('button', { name: /Zuordnen/ }))
    expect(screen.getByText('Frage 1 von 1')).toBeInTheDocument()
    for (const pair of matchFixture.pairs) {
      await user.click(screen.getByRole('button', { name: `Antwort ${pair.answer}` }))
      await user.click(screen.getByRole('button', { name: `Ziel ${pair.target}, leer` }))
    }
    await user.click(screen.getByRole('button', { name: 'Prüfen' }))
    await user.click(screen.getByRole('button', { name: 'Weiter' }))
    expect(screen.getByRole('heading', { name: /100 Punkte/ })).toBeInTheDocument()
    expect(screen.getByText('Neuer Bestwert!')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Zur Übersicht' }))
    expect(screen.getByRole('button', { name: /Zuordnen.*Bestwert 100/ })).toBeInTheDocument()
  })

  it('kann eine Runde abbrechen', async () => {
    const user = renderApp()
    await user.click(screen.getByRole('button', { name: /Reihenfolge/ }))
    await user.click(screen.getByRole('button', { name: 'Runde abbrechen' }))
    expect(screen.getByRole('button', { name: /Karte/ })).toBeInTheDocument()
  })
})
