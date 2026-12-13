import { act, render, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { createRng } from '../../domain/random'
import { createMemoryHub } from '../../multiplayer/memory-transport'
import { RoomSession } from '../../multiplayer/session'
import { RoomScreen } from '../RoomScreen'
import { categoriesFixture, mapsFixture } from './fixtures'

const anna = { id: 'a', name: 'Anna', color: 'gold' }
const ben = { id: 'b', name: 'Ben', color: 'rose' }

async function settle() {
  await act(async () => {
    for (let i = 0; i < 5; i++) await Promise.resolve()
  })
}

describe('RoomScreen', () => {
  it('Lobby, Start, Frage und Rangliste für Host und Gast', async () => {
    const user = userEvent.setup()
    const hub = createMemoryHub()
    const host = RoomSession.host({ transport: hub.transport(), me: anna, code: 'ABCD', settings: { categoryIds: [], count: 5, seconds: 30 } })
    const guest = RoomSession.guest({ transport: hub.transport(), me: ben, code: 'ABCD' })
    const common = { categories: categoriesFixture, maps: mapsFixture, rng: createRng(1), onLeave: () => {} }
    const { container: hostView } = render(<RoomScreen session={host} {...common} />)
    const { container: guestView } = render(<RoomScreen session={guest} {...common} />)
    await settle()

    const h = within(hostView)
    const g = within(guestView)
    expect(h.getByText('ABCD', { selector: '.lobby-code' })).toBeInTheDocument()
    expect(g.getByText('Ben (du)')).toBeInTheDocument()
    expect(g.getByText(/Warte, bis Anna startet/)).toBeInTheDocument()
    expect(h.getByRole('button', { name: 'Spiel starten' })).toBeDisabled()

    await user.click(h.getByRole('checkbox', { name: /Kantone/ }))
    await user.click(h.getByRole('button', { name: 'Spiel starten' }))
    await settle()

    expect(h.getByText(/Frage 1 von 2/)).toBeInTheDocument()
    expect(g.getByText(/Frage 1 von 2/)).toBeInTheDocument()
    expect(g.getByRole('timer')).toBeInTheDocument()

    act(() => host.reveal())
    await settle()
    expect(g.getByRole('list', { name: 'Rangliste' })).toBeInTheDocument()
    expect(h.getByRole('button', { name: 'Nächste Frage' })).toBeInTheDocument()
    expect(g.queryByRole('button', { name: 'Nächste Frage' })).not.toBeInTheDocument()
    host.leave()
    guest.leave()
  })

  it('Abwechselnd: einer spielt, die anderen schauen zu, danach sehen alle die Antwort', async () => {
    const user = userEvent.setup()
    const hub = createMemoryHub()
    const host = RoomSession.host({ transport: hub.transport(), me: anna, code: 'ABCD', settings: { categoryIds: [], count: 5, seconds: 30 } })
    const guest = RoomSession.guest({ transport: hub.transport(), me: ben, code: 'ABCD' })
    const common = { categories: categoriesFixture, maps: mapsFixture, rng: createRng(1), onLeave: () => {} }
    const { container: hostView } = render(<RoomScreen session={host} {...common} />)
    const { container: guestView } = render(<RoomScreen session={guest} {...common} />)
    await settle()
    const h = within(hostView)
    const g = within(guestView)

    await user.click(h.getByRole('radio', { name: 'Abwechselnd' }))
    await user.click(h.getByRole('checkbox', { name: /Weltraum/ }))
    await user.click(h.getByRole('button', { name: 'Spiel starten' }))
    await settle()

    // Anna ist dran, Ben schaut zu
    expect(g.getByText('Anna ist dran')).toBeInTheDocument()
    expect(g.queryByRole('button', { name: 'Prüfen' })).not.toBeInTheDocument()
    const target = h.getAllByRole('button', { name: /^Ziel / })[0]
    await user.click(h.getAllByRole('button', { name: /^Antwort / })[0])
    await user.click(target)
    await settle()
    expect(g.getByRole('table', { name: 'Antworten der Spieler' })).toBeInTheDocument()

    act(() => host.reveal())
    await settle()
    expect(g.getByRole('table', { name: 'Antworten der Spieler' })).toBeInTheDocument()
    expect(within(g.getByRole('table', { name: 'Antworten der Spieler' })).getByRole('columnheader', { name: 'Anna' })).toBeInTheDocument()
    host.leave()
    guest.leave()
  })
})
