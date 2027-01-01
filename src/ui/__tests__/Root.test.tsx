import { act, fireEvent, render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { Root } from '../../Root'
import { LoginScreen } from '../LoginScreen'

function Game({ initialRoom }: { initialRoom?: string }) {
  return initialRoom ? <div>Raum {initialRoom}</div> : <LoginScreen onLogin={vi.fn()} />
}

function setup(initialRoom?: string, loadGame = vi.fn(async () => Game)) {
  const reload = vi.fn()
  const idle = vi.fn<(callback: () => void) => void>()
  vi.stubGlobal('requestIdleCallback', idle)
  vi.stubGlobal('cancelIdleCallback', vi.fn())
  render(
    <StrictMode>
      <Root catalog={[]} storage={localStorage} initialRoom={initialRoom} loadGame={loadGame} reload={reload} />
    </StrictMode>,
  )
  return { loadGame, reload, idle, preload: () => idle.mock.calls.at(-1)![0]() }
}

function start() {
  fireEvent.click(screen.getAllByRole('button', { name: 'Jetzt spielen' })[0])
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  localStorage.clear()
})

it('zeigt zuerst die Startseite und öffnet nach dem Vorladen sofort die Anmeldung', async () => {
  const { loadGame, preload } = setup()
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Wer weiss mehr')
  expect(loadGame).not.toHaveBeenCalled()
  await act(async () => preload())
  start()
  expect(screen.getByLabelText('Dein Name')).toBeInTheDocument()
  expect(loadGame).toHaveBeenCalledTimes(1)
})

it('zeigt beim Start den Ladestatus und nutzt die laufende Anfrage', async () => {
  let finish!: (game: typeof Game) => void
  const pending = new Promise<typeof Game>((resolve) => {
    finish = resolve
  })
  const { loadGame, preload } = setup(undefined, vi.fn(() => pending))
  preload()
  start()
  expect(screen.getByRole('status')).toHaveTextContent('Lädt …')
  finish(Game)
  expect(await screen.findByLabelText('Dein Name')).toBeInTheDocument()
  expect(loadGame).toHaveBeenCalledTimes(1)
})

it('bietet nach einem Ladefehler einen Neustart an', async () => {
  const { reload } = setup(undefined, vi.fn(async () => Game).mockRejectedValueOnce(new Error()))
  start()
  expect(await screen.findByRole('alert')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Neu laden' }))
  expect(reload).toHaveBeenCalledOnce()
})

it('lädt mit Einladung sofort und übergibt den Raum', async () => {
  const { loadGame } = setup('ABCD')
  expect(screen.getByRole('status')).toBeInTheDocument()
  expect(await screen.findByText('Raum ABCD')).toBeInTheDocument()
  expect(loadGame).toHaveBeenCalledOnce()
})

it('überspringt mit gespeicherter Identität die Startseite', async () => {
  localStorage.setItem('gipfeliiq.player', JSON.stringify({ id: '1', name: 'Lea' }))
  setup()
  expect(screen.getByRole('status')).toBeInTheDocument()
  expect(await screen.findByLabelText('Dein Name')).toBeInTheDocument()
})

it('versucht nach stillem Vorladefehler beim Klick erneut zu laden', async () => {
  const { loadGame, preload } = setup(undefined, vi.fn(async () => Game).mockRejectedValueOnce(new Error()))
  await act(async () => preload())
  expect(screen.queryByRole('alert')).toBeNull()
  start()
  expect(await screen.findByLabelText('Dein Name')).toBeInTheDocument()
  expect(loadGame).toHaveBeenCalledTimes(2)
})

it('lädt im Datensparmodus erst beim Klick', async () => {
  vi.stubGlobal('navigator', { connection: { saveData: true } })
  const { idle } = setup()
  expect(idle).not.toHaveBeenCalled()
  start()
  expect(await screen.findByLabelText('Dein Name')).toBeInTheDocument()
})

it('versucht nach einem Klick während des fehlgeschlagenen Vorladens genau einmal neu zu laden', async () => {
  const { preload, loadGame } = setup(undefined, vi.fn(async () => Game).mockRejectedValue(new Error()))
  preload()
  start()
  expect(await screen.findByRole('alert')).toBeInTheDocument()
  expect(loadGame).toHaveBeenCalledTimes(2)
})

it('lädt ohne requestIdleCallback zeitversetzt vor', async () => {
  vi.useFakeTimers()
  vi.stubGlobal('requestIdleCallback', undefined)
  const loadGame = vi.fn(async () => Game)
  render(<Root catalog={[]} storage={localStorage} loadGame={loadGame} />)
  expect(loadGame).not.toHaveBeenCalled()
  await act(async () => { await vi.advanceTimersByTimeAsync(2000) })
  expect(loadGame).toHaveBeenCalledOnce()
})

it('fängt Fehler im Spiel ab und bietet Neuladen an', async () => {
  const reload = vi.fn()
  function Broken(): never { throw Error('kaputt') }
  render(<Root catalog={[]} storage={localStorage} initialRoom="ABCD" loadGame={async () => Broken} reload={reload} />)
  expect(await screen.findByRole('alert')).toHaveTextContent('Da ist etwas schiefgelaufen.')
  fireEvent.click(screen.getByRole('button', { name: 'Neu laden' }))
  expect(reload).toHaveBeenCalledOnce()
})
