import { StrictMode } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Effects, EffectSettings, FinishEffects, SoundButton } from '../Effects'
import { Timer } from '../Timer'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  sessionStorage.clear()
})

it('tickt nur in den letzten fünf Sekunden, pausiert und verstummt sofort', () => {
  vi.useFakeTimers()
  const player = { play: vi.fn(), unlock: vi.fn(), stop: vi.fn() }
  const deadline = Date.now() + 6000
  const view = (paused: number | null) => (
    <Effects player={player}>
      <EffectSettings />
      <SoundButton />
      <Timer deadline={deadline} total={6} paused={paused} />
    </Effects>
  )
  const { rerender } = render(view(null))
  expect(player.unlock).not.toHaveBeenCalled()
  fireEvent.keyDown(window, { key: 'Enter' })
  expect(player.unlock).toHaveBeenCalled()
  expect(player.play).not.toHaveBeenCalled()
  act(() => vi.advanceTimersByTime(1000))
  expect(player.play).toHaveBeenCalledWith('tick')
  rerender(view(4000))
  act(() => vi.advanceTimersByTime(2000))
  expect(player.play).toHaveBeenCalledOnce()
  fireEvent.click(screen.getByRole('button', { name: 'Töne ausschalten' }))
  expect(player.stop).toHaveBeenCalled()
  expect(screen.getByRole('switch', { name: 'Töne' })).not.toBeChecked()
  rerender(view(null))
  act(() => vi.advanceTimersByTime(3000))
  expect(player.play).toHaveBeenCalledOnce()
})

it('zeigt Konfetti einmal, räumt auf und erkennt dasselbe Ziel nach Neuladen', () => {
  vi.useFakeTimers()
  const result = <StrictMode><FinishEffects round="abc" record /></StrictMode>
  const page = render(result)
  const pieces = document.querySelectorAll('.confetti > *')
  expect(pieces.length).toBeGreaterThan(0)
  expect(pieces.length).toBeLessThanOrEqual(80)
  page.rerender(result)
  act(() => vi.advanceTimersByTime(2600))
  expect(document.querySelector('.confetti')).toBeNull()
  page.unmount()
  render(result)
  expect(document.querySelector('.confetti')).toBeNull()
})

it('respektiert reduzierte Bewegung', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  render(<FinishEffects record />)
  expect(document.querySelector('.confetti')).toBeNull()
})

it('tickt genau fünfmal und nie für Zuschauer', () => {
  vi.useFakeTimers()
  const player = { play: vi.fn(), unlock: vi.fn(), stop: vi.fn() }
  const deadline = Date.now() + 6000
  render(
    <Effects player={player}>
      <Timer deadline={deadline} total={6} />
      <Timer deadline={deadline} total={6} canAnswer={false} />
    </Effects>,
  )
  for (let i = 0; i < 6; i++) act(() => vi.advanceTimersByTime(1000))
  expect(player.play).toHaveBeenCalledTimes(5)
})

it('speichert beide Schalter und feiert stumm ohne Konfetti', () => {
  const player = { play: vi.fn(), unlock: vi.fn(), stop: vi.fn() }
  const page = render(<Effects storage={sessionStorage}><EffectSettings /></Effects>)
  for (const name of ['Töne', 'Konfetti']) fireEvent.click(screen.getByRole('switch', { name }))
  page.unmount()
  render(
    <Effects storage={sessionStorage} player={player}>
      <FinishEffects badges={1} />
      <SoundButton />
    </Effects>,
  )
  expect(screen.getByRole('button', { name: 'Töne einschalten' })).toBeInTheDocument()
  expect(document.querySelector('.confetti')).toBeNull()
  expect(player.play).not.toHaveBeenCalled()
})
