import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Home } from '../Home'
import { categoriesFixture } from './fixtures'

function setup(online = true, favorites: string[] = []) {
  const handlers = { onCreateRoom: vi.fn(), onJoinRoom: vi.fn(), onTrain: vi.fn(), onEditName: vi.fn() }
  render(<Home me={{ id: 'a', name: 'Anna', color: 'gold' }} categories={categoriesFixture} online={online} best={() => 0} favorites={favorites} {...handlers} />)
  return { user: userEvent.setup(), ...handlers }
}

describe('Home', () => {
  it('begrüsst mit Namen und erstellt einen Raum', async () => {
    const { user, onCreateRoom } = setup()
    expect(screen.getByText('Grüezi Anna')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Raum erstellen' }))
    expect(onCreateRoom).toHaveBeenCalled()
  })

  it('tritt mit Code bei (gross geschrieben) und prüft das Format', async () => {
    const { user, onJoinRoom } = setup()
    await user.type(screen.getByLabelText('Raumcode'), 'ab')
    await user.click(screen.getByRole('button', { name: 'Beitreten' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Der Code hat 4 Buchstaben.')
    await user.clear(screen.getByLabelText('Raumcode'))
    await user.type(screen.getByLabelText('Raumcode'), 'abcd')
    await user.click(screen.getByRole('button', { name: 'Beitreten' }))
    expect(onJoinRoom).toHaveBeenCalledWith('ABCD')
  })

  it('zeigt Kategorien nach Gruppen und startet ein Training', async () => {
    const { user, onTrain } = setup()
    expect(screen.getByRole('heading', { name: 'Schweiz' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Weltraum/ }))
    expect(onTrain).toHaveBeenCalledWith('weltraum')
  })

  it('erklärt, wenn Multiplayer nur zwischen Tabs geht', () => {
    setup(false)
    expect(screen.getByText(/nur zwischen Tabs in diesem Browser/)).toBeInTheDocument()
  })

  it('filtert die Kategorien nach Schweiz oder Welt', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('radio', { name: 'Welt' }))
    expect(screen.queryByRole('button', { name: /Kantone/ })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Weltraum/ })).toBeInTheDocument()
  })

  it('zeigt oft gespielte Kategorien zuoberst', () => {
    setup(true, ['weltraum'])
    const heading = screen.getByRole('heading', { name: 'Oft gespielt' })
    expect(heading.parentElement).toHaveTextContent('Weltraum')
  })
})
