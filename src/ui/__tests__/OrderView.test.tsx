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
    expect(screen.getByRole('status')).toHaveTextContent('Alles richtig')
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
    expect(labels()).toEqual(['Säntis', 'Matterhorn', 'Rigi', 'Pilatus', 'Eiger'])
    expect(screen.getByRole('status')).toHaveTextContent('2 Einträge falsch eingeordnet')
    expect(screen.getAllByText(/gehört auf Platz/).map(el => el.textContent))
      .toEqual(['gehört auf Platz 3', 'gehört auf Platz 5'])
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

  it('zeigt Zuschauern die Einträge schon vor der ersten Verschiebung', () => {
    const onDraft = vi.fn()
    render(<OrderView categoryName="T" question={orderFixture} rng={createRng(2)} onDone={vi.fn()} live onDraft={onDraft} />)
    expect(onDraft).toHaveBeenCalledWith({ kind: 'order', order: labels() })
  })
})
