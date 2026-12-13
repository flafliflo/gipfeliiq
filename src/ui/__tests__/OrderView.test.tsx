import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { createRng } from '../../domain/random'
import { OrderView } from '../OrderView'
import { orderFixture } from './fixtures'

function labels() {
  return within(screen.getByRole('list', { name: 'Reihenfolge' }))
    .getAllByRole('listitem')
    .map((li) => li.getAttribute('data-label'))
}

describe('OrderView', () => {
  it('verschiebt Einträge mit den Pfeil-Knöpfen', async () => {
    const user = userEvent.setup()
    render(<OrderView categoryName="Testkategorie" question={orderFixture} rng={createRng(2)} onDone={vi.fn()} />)
    const before = labels()
    await user.click(screen.getByRole('button', { name: `${before[1]} nach oben` }))
    const after = labels()
    expect(after[0]).toBe(before[1])
    expect(after[1]).toBe(before[0])
  })

  it('wertet aus, zeigt die Werte und meldet die Punkte', async () => {
    const user = userEvent.setup()
    const onDone = vi.fn()
    render(<OrderView categoryName="Testkategorie" question={orderFixture} rng={createRng(2)} onDone={onDone} />)
    // Sortieren wie ein Mensch: so lange nach oben schieben, bis die Reihenfolge stimmt
    const target = ['Rigi', 'Pilatus', 'Säntis', 'Eiger', 'Matterhorn']
    for (let pos = 0; pos < target.length; pos++) {
      while (labels().indexOf(target[pos]) > pos) {
        await user.click(screen.getByRole('button', { name: `${target[pos]} nach oben` }))
      }
    }
    await user.click(screen.getByRole('button', { name: 'Prüfen' }))
    expect(screen.getByRole('status')).toHaveTextContent('5 von 5 an der richtigen Stelle')
    expect(screen.getByText(/4.478 m ü\. M\./)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Weiter' }))
    expect(onDone).toHaveBeenCalledWith(100)
  })
})

describe('OrderView Lösung', () => {
  it('zeigt bei falschen Einträgen den richtigen Platz', async () => {
    const user = userEvent.setup()
    render(<OrderView categoryName="Testkategorie" question={orderFixture} rng={createRng(2)} onDone={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Prüfen' }))
    const wrong = labels().filter((label, i) => label !== ['Rigi', 'Pilatus', 'Säntis', 'Eiger', 'Matterhorn'][i])
    expect(wrong.length).toBeGreaterThan(0)
    const rigiPlace = labels().indexOf('Rigi') === 0 ? null : screen.getByText('gehört auf Platz 1')
    if (rigiPlace) expect(rigiPlace).toBeInTheDocument()
    expect(screen.getAllByText(/gehört auf Platz \d/)).toHaveLength(wrong.length)
  })

  it('meldet die Reihenfolge als Zwischenstand und beim Prüfen', async () => {
    const user = userEvent.setup()
    const onDraft = vi.fn()
    const onChecked = vi.fn()
    render(<OrderView categoryName="T" question={orderFixture} rng={createRng(2)} onDone={vi.fn()} live onDraft={onDraft} onChecked={onChecked} />)
    const before = labels()
    await user.click(screen.getByRole('button', { name: `${before[1]} nach oben` }))
    expect(onDraft).toHaveBeenLastCalledWith({ kind: 'order', order: labels() })
    await user.click(screen.getByRole('button', { name: 'Prüfen' }))
    expect(onChecked).toHaveBeenCalledWith(expect.any(Number), { kind: 'order', order: labels() })
  })
})
