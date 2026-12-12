import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MapView } from '../MapView'
import { mapsFixture, placeFixture, worldPlaceFixture } from './fixtures'

describe('MapView', () => {
  it('fragt nach dem Ort und setzt den Tipp per Tastatur', async () => {
    const user = userEvent.setup()
    const onDone = vi.fn()
    render(<MapView categoryName="Testkategorie" question={placeFixture} map={mapsFixture.switzerland} onDone={onDone} />)
    expect(screen.getByRole('heading', { name: /Wo liegt «Bern»\?/ })).toBeInTheDocument()
    const map = screen.getByRole('application', { name: /Karte der Schweiz/ })
    map.focus()
    await user.keyboard('{ArrowLeft}{Enter}')
    await user.click(screen.getByRole('button', { name: 'Tipp abgeben' }))
    expect(screen.getByRole('status')).toHaveTextContent(/km daneben/)
    await user.click(screen.getByRole('button', { name: 'Weiter' }))
    expect(onDone).toHaveBeenCalledTimes(1)
    const points = onDone.mock.calls[0][0]
    expect(points).toBeGreaterThanOrEqual(0)
    expect(points).toBeLessThanOrEqual(100)
  })

  it('kann erst abgeben, wenn ein Punkt gesetzt ist', () => {
    render(<MapView categoryName="Testkategorie" question={placeFixture} map={mapsFixture.switzerland} onDone={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Tipp abgeben' })).toBeDisabled()
  })

  it('zeigt Weltfragen auf der Weltkarte und rechnet mit dem Welt-Massstab', async () => {
    const user = userEvent.setup()
    const onDone = vi.fn()
    render(<MapView categoryName="Weltkarte" question={worldPlaceFixture} map={mapsFixture.world} onDone={onDone} />)
    const map = screen.getByRole('application', { name: /Weltkarte/ })
    map.focus()
    await user.keyboard('{Enter}')
    await user.click(screen.getByRole('button', { name: 'Tipp abgeben' }))
    await user.click(screen.getByRole('button', { name: 'Weiter' }))
    // Kartenmitte (ca. 8° N, 0° O) liegt rund 4000 km von Nairobi: 0 Punkte, aber keine negativen
    expect(onDone).toHaveBeenCalledWith(0)
  })
})
