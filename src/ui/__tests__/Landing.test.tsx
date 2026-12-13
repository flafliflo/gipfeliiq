import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Landing } from '../Landing'
import { categoriesFixture } from './fixtures'

afterEach(() => vi.useRealTimers())

describe('Landing', () => {
  it('zeigt Titel, Zahlen und startet mit «Jetzt spielen»', async () => {
    const onStart = vi.fn()
    render(<Landing categories={categoriesFixture} onStart={onStart} />)
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    expect(screen.getByText('Kategorien')).toBeInTheDocument()
    await userEvent.setup().click(screen.getAllByRole('button', { name: 'Jetzt spielen' })[0])
    expect(onStart).toHaveBeenCalled()
  })

  it('zeigt alle Kategorien im Laufband', () => {
    render(<Landing categories={categoriesFixture} onStart={vi.fn()} />)
    const band = screen.getByRole('list', { name: 'Alle Kategorien' })
    for (const c of categoriesFixture) expect(band).toHaveTextContent(c.name)
  })

  it('spielt im Beispiel nacheinander verschiedene Fragetypen vor', () => {
    vi.useFakeTimers()
    render(<Landing categories={categoriesFixture} onStart={vi.fn()} />)
    const first = screen.getByRole('img', { name: /^Beispiel:/ }).getAttribute('aria-label')
    act(() => vi.advanceTimersByTime(5000))
    expect(screen.getByRole('img', { name: /^Beispiel:/ }).getAttribute('aria-label')).not.toBe(first)
  })
})
