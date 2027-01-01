import { act, fireEvent, render, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { encode } from 'uqr'
import { createOrder } from '../../domain/ordering'
import { createMatch } from '../../domain/matching'
import { createRng, seedFrom } from '../../domain/random'
import { RoomSession } from '../../multiplayer/session'
import { createMemoryHub } from '../../multiplayer/memory-transport'
import { RoomScreen } from '../RoomScreen'
import Tv from '../tv/Tv'
import { categoriesFixture, mapsFixture, countryFixture, photoFixture, matchFixture, orderFixture, placeFixture } from './fixtures'

const flag = { ...matchFixture, pictures: 'emoji' as const, pairs: ['🇨🇭','🇮🇹','🇫🇷','🇩🇪'].map((target,i) => ({ target, answer: matchFixture.pairs[i].answer })) }
function setup(match = matchFixture) {
  const hub = createMemoryHub()
  const code = 'ABCD'
  const host = RoomSession.host({ code, transport: hub.transport(), me: { id: 'a', name: 'Anna', color: 'rose' },
    settings: { categoryIds: ['kantone'], count: 1, seconds: 30 } })
  const categories = [{ ...categoriesFixture[0], match: [match] }, categoriesFixture[1]]
  return { hub, host, categories, tv: <Tv code={code} transport={hub.transport()} content={{ categories, maps: mapsFixture }} /> }
}

it('teilt den QR-Link, kopiert oder zeigt ihn an', async () => {
  const { host, categories } = setup()
  const room = () => <RoomScreen session={host} categories={categories} maps={mapsFixture} rng={createRng(1)} onLeave={() => {}} />
  const view = render(room())
  const url = location.origin + location.pathname + '?raum=ABCD'
  const svg = await view.findByLabelText('QR-Code zum Beitreten')
  const data = encode(url, { border: 4 }).data
  const cells = [...svg.querySelector('path')!.getAttribute('d')!.matchAll(/M(\d+) (\d+)/g)].map(m => [Number(m[1]), Number(m[2])])
  expect(cells).toEqual(data.flatMap((row,y) => row.flatMap((on,x) => on ? [[x,y]] : [])))
  const share = vi.fn().mockResolvedValue(undefined)
  const writeText = vi.fn().mockRejectedValueOnce(new Error()).mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { share, maxTouchPoints: 1, clipboard: { writeText } })
  try {
    view.rerender(room())
    fireEvent.click(view.getByText('Einladungslink teilen'))
    expect(share).toHaveBeenCalledWith({ title: 'gipfeliIQ', text: 'Spiel mit: Raum ABCD', url })
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    view.rerender(room())
    fireEvent.click(view.getByText('Einladungslink kopieren'))
    expect(await view.findByText(url)).toBeInTheDocument()
    fireEvent.click(view.getByText('Einladungslink kopieren'))
    expect(await view.findByText('Link kopiert')).toBeInTheDocument()
    expect(writeText).toHaveBeenCalledWith(url)
  } finally {
    vi.unstubAllGlobals()
    host.disconnect()
  }
})

it.each([countryFixture, photoFixture, flag, matchFixture])('trennt Ziele und Antworten bei $id', async match => {
  const { host, tv } = setup(match)
  const view = render(tv)
  await view.findByText('ABCD')
  act(() => host.start([{ kind: 'match', categoryId: 'kantone', id: match.id }]))
  await view.findByText(match.prompt)
  const targets = view.getByLabelText('Ziele')
  for (const p of match.pairs) expect(targets.textContent).not.toContain(p.answer)
  const mixed = createMatch(match, createRng(seedFrom('ABCD:0:' + match.id)))
  expect(view.getByLabelText('Auswahl').textContent).toBe(mixed.answers.join(''))
  expect(view.queryByText('Lösung')).toBeNull()
  act(() => host.reveal())
  await view.findByText('Lösung')
  expect(view.getByText('Rangliste')).toBeInTheDocument()
  act(() => host.next())
  await view.findByLabelText('Podest')
  host.disconnect()
})

it('zeigt die Reihenfolge vom Handy, Teams und den Live-Entwurf', async () => {
  const { host, tv, hub } = setup()
  const guest = RoomSession.guest({ transport: hub.transport(), code: 'ABCD', me: { id: 'b', name: 'Ben', color: 'rose' } })
  await Promise.resolve()
  host.updateSettings({ ...host.state!.settings, mode: 'turns', teams: true })
  host.start([{ kind: 'order', categoryId: 'berge', id: orderFixture.id }])
  const view = render(tv)
  await view.findByText('Anna ist dran')
  expect(view.getByLabelText('Teamwertung')).toBeInTheDocument()
  const mixed = createOrder(orderFixture, createRng(seedFrom('ABCD:0:' + orderFixture.id)))
  expect(view.getByLabelText('Reihenfolge').textContent).toBe(mixed.map(i => i.label).join(''))
  expect(view.container.textContent).not.toContain('1798')
  const order = mixed.reverse().map(i => i.label)
  host.sendDraft(0, { kind: 'order', order })
  await waitFor(() => expect(view.getByLabelText('Reihenfolge').textContent).toBe(order.join('')))
  host.reveal()
  await view.findByText('Lösung')
  expect(view.getByLabelText('Teamwertung')).toBeInTheDocument()
  guest.disconnect()
  host.disconnect()
})

it('zeigt erst bei der Auflösung Ort und Tipp auf der Karte', async () => {
  const { host, tv, hub } = setup()
  const guest = RoomSession.guest({ transport: hub.transport(), code: 'ABCD', me: { id: 'b', name: 'Ben', color: 'rose' } })
  await Promise.resolve()
  host.start([{ kind: 'place', categoryId: 'berge', id: placeFixture.id }])
  const view = render(tv)
  await view.findByText(/Wo liegt/)
  expect(view.getByText('0 von 2 haben geantwortet')).toBeInTheDocument()
  expect(view.container.querySelector('circle')).toBeNull()
  host.answer(0, 100, { kind: 'place', lat: 47, lon: 7 })
  await view.findByText('1 von 2 haben geantwortet')
  expect(view.container.querySelector('circle')).toBeNull()
  guest.answer(0, 50, { kind: 'place', lat: 46, lon: 8 })
  await view.findByText('Lösung')
  expect(view.container.querySelectorAll('.map-pin,.map-solution')).toHaveLength(3)
  guest.disconnect()
  host.disconnect()
})

it('fragt nach acht Sekunden nach einem anderen Code', async () => {
  vi.useFakeTimers()
  try {
    const view = render(<Tv transport={createMemoryHub().transport()} code="ABCD"
      content={{ categories: categoriesFixture, maps: mapsFixture }} />)
    await act(async () => { await vi.advanceTimersByTimeAsync(7999) })
    expect(view.queryByText('Raum nicht gefunden')).toBeNull()
    await act(async () => { await vi.advanceTimersByTimeAsync(1) })
    expect(view.getByText('Raum nicht gefunden')).toBeInTheDocument()
    expect(view.getByLabelText('Raumcode')).toBeInTheDocument()
  } finally {
    vi.useRealTimers()
  }
})
