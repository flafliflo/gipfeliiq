import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CategoryPicker } from '../CategoryPicker'
import { categoriesFixture } from './fixtures'

function setup(selected: string[] = ['kantone']) {
  const onChange = vi.fn()
  render(<CategoryPicker categories={categoriesFixture} selected={selected} favorites={['weltraum', 'berge']} onChange={onChange} />)
  return { onChange, user: userEvent.setup() }
}

describe('CategoryPicker', () => {
  it('filtert nach Welt und wählt alle sichtbaren dazu', async () => {
    const { user, onChange } = setup()
    await user.click(screen.getByRole('radio', { name: 'Welt' }))
    expect(screen.queryByRole('checkbox', { name: /Kantone/ })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Alle wählen' }))
    expect(onChange).toHaveBeenLastCalledWith(['kantone', 'weltraum'])
  })

  it('leert die Auswahl und setzt die Favoriten', async () => {
    const { user, onChange } = setup(['kantone', 'berge'])
    await user.click(screen.getByRole('button', { name: 'Keine' }))
    expect(onChange).toHaveBeenLastCalledWith([])
    await user.click(screen.getByRole('button', { name: 'Meine Favoriten' }))
    expect(onChange).toHaveBeenLastCalledWith(['weltraum', 'berge'])
  })
})
