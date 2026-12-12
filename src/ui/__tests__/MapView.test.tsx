import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MapView } from '../MapView'
import { outlineFixture, placeFixture } from './fixtures'

describe('MapView', () => {
  it('fragt nach dem Ort und setzt den Tipp per Tastatur', async () => {
    const user = userEvent.setup()
    const onDone = vi.fn()
    render(<MapView categoryName="Testkategorie" question={placeFixture} outline={outlineFixture} lakes={[]} onDone={onDone} />)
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
    render(<MapView categoryName="Testkategorie" question={placeFixture} outline={outlineFixture} lakes={[]} onDone={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Tipp abgeben' })).toBeDisabled()
  })
})
