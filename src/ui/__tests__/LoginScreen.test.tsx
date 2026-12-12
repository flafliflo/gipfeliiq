import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { LoginScreen } from '../LoginScreen'

describe('LoginScreen', () => {
  it('verlangt einen Namen', async () => {
    const user = userEvent.setup()
    const onLogin = vi.fn()
    render(<LoginScreen onLogin={onLogin} />)
    await user.click(screen.getByRole('button', { name: 'Los geht’s' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Bitte gib einen Namen ein.')
    expect(onLogin).not.toHaveBeenCalled()
  })

  it('meldet mit Name und Farbe an', async () => {
    const user = userEvent.setup()
    const onLogin = vi.fn()
    render(<LoginScreen onLogin={onLogin} />)
    await user.type(screen.getByLabelText('Dein Name'), 'Flavio')
    await user.click(screen.getByRole('radio', { name: 'Gletscher' }))
    await user.click(screen.getByRole('button', { name: 'Los geht’s' }))
    expect(onLogin).toHaveBeenCalledWith({ name: 'Flavio', color: 'glacier' })
  })

  it('füllt beim Ändern den bisherigen Namen ein', () => {
    render(<LoginScreen initial={{ id: 'x', name: 'Anna', color: 'rose' }} onLogin={vi.fn()} onCancel={vi.fn()} />)
    expect(screen.getByLabelText('Dein Name')).toHaveValue('Anna')
    expect(screen.getByRole('radio', { name: 'Rose' })).toBeChecked()
  })
})
