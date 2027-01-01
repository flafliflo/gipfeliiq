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
    expect(map.parentElement).not.toContainElement(screen.getByLabelText('Karte vergrössern'))
    const width = () => Number(map.getAttribute('viewBox')!.split(' ')[2])
    const full = width()
    map.focus()
    await user.keyboard('{ArrowLeft}{Enter}')
    await user.click(screen.getByRole('button', { name: 'Tipp abgeben' }))
    expect(width()).toBeGreaterThanOrEqual(full / 3 - 0.1)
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

  it('meldet den Tipp als Koordinaten mit', async () => {
    const user = userEvent.setup()
    const onDraft = vi.fn()
    const onChecked = vi.fn()
    render(<MapView categoryName="T" question={placeFixture} map={mapsFixture.switzerland} onDone={vi.fn()} live onDraft={onDraft} onChecked={onChecked} />)
    screen.getByRole('application').focus()
    await user.keyboard('{Enter}')
    expect(onDraft).toHaveBeenLastCalledWith({ kind: 'place', lat: expect.any(Number), lon: expect.any(Number) })
    await user.click(screen.getByRole('button', { name: 'Tipp abgeben' }))
    const [, detail] = onChecked.mock.calls[0]
    expect(detail.lat).toBeGreaterThan(45.8)
    expect(detail.lat).toBeLessThan(47.9)
  })

  it('lässt sich mit Knöpfen und Tasten zoomen', async () => {
    const user = userEvent.setup()
    render(<MapView categoryName="T" question={worldPlaceFixture} map={mapsFixture.world} onDone={vi.fn()} />)
    const map = screen.getByRole('application', { name: /Weltkarte/ })
    const full = map.getAttribute('viewBox')
    expect(screen.getByRole('button', { name: 'Karte verkleinern' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Karte vergrössern' }))
    const zoomed = map.getAttribute('viewBox')
    expect(zoomed).not.toBe(full)
    expect(Number(zoomed?.split(' ')[2])).toBeLessThan(Number(full?.split(' ')[2]))
    map.focus()
    await user.keyboard('-')
    expect(map.getAttribute('viewBox')).toBe(full)
  })
})
