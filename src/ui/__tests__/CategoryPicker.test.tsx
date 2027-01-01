import { createRng } from '../../domain/random'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CategoryPicker } from '../CategoryPicker'
import { categoriesFixture } from './fixtures'

function setup(selected: string[] = ['kantone']) {
  const onChange = vi.fn()
  render(<CategoryPicker rng={createRng(1)} categories={categoriesFixture} selected={selected} favorites={['weltraum', 'berge']} onChange={onChange} />)
  return { onChange, user: userEvent.setup() }
}

describe('CategoryPicker', () => {
  it('filtert nach Welt und wählt alle sichtbaren dazu', async () => {
    const { user, onChange } = setup()
    await user.click(screen.getByRole('button', { name: 'Kategorien ändern' }))
    await user.click(screen.getByRole('radio', { name: 'Welt' }))
    expect(screen.queryByRole('checkbox', { name: /Kantone/ })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Alle wählen' }))
    expect(onChange).toHaveBeenLastCalledWith(['kantone', 'weltraum'])
  })

  it('leert die Auswahl und setzt die Favoriten', async () => {
    const { user, onChange } = setup(['kantone', 'berge'])
    await user.click(screen.getByRole('button', { name: 'Kategorien ändern' }))
    await user.click(screen.getByRole('button', { name: 'Keine' }))
    expect(onChange).toHaveBeenLastCalledWith([])
    await user.click(screen.getByRole('button', { name: 'Meine Favoriten' }))
    expect(onChange).toHaveBeenLastCalledWith(['weltraum', 'berge'])
  })
})

it('zeigt geschlossen sechs Chips, den Rest als Zahl und den Mix', async () => {
  const categories = Array.from({ length: 8 }, (_, i) => ({
    ...categoriesFixture[i % 3], id: String(i), name: 'Kategorie ' + i,
  }))
  const onChange = vi.fn()
  render(<CategoryPicker rng={createRng(3)} categories={categories} selected={categories.map(c => c.id)}
    favorites={[]} onChange={onChange} />)
  expect(screen.getByText('Kategorien (8)')).toBeInTheDocument()
  expect(screen.getAllByText(/^Kategorie /)).toHaveLength(6)
  expect(screen.getByText('und 2 weitere')).toBeInTheDocument()
  expect(screen.queryByRole('checkbox')).toBeNull()
  expect(screen.queryByText('Meine Favoriten')).toBeNull()
  const toggle = screen.getByRole('button', { name: 'Kategorien ändern' })
  expect(toggle).toHaveAttribute('aria-expanded', 'false')
  const user = userEvent.setup()
  await user.click(screen.getByText('Bunter Mix'))
  expect(onChange).toHaveBeenCalledOnce()
  await user.click(toggle)
  expect(toggle).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getAllByRole('checkbox')).toHaveLength(8)
})
