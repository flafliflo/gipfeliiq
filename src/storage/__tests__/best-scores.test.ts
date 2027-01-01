import { describe, expect, it } from 'vitest'
import { createLocalBestScores, createMemoryBestScores } from '../best-scores'

describe('best scores', () => {
  it('merkt sich nur höhere Werte und meldet einen neuen Bestwert', () => {
    const store = createMemoryBestScores()
    expect(store.get('match')).toBe(0)
    expect(store.record('match', 300)).toBe(true)
    expect(store.record('match', 200)).toBe(false)
    expect(store.get('match')).toBe(300)
    expect(store.get('map')).toBe(0)
  })

  it('speichert im localStorage und liest beim nächsten Start wieder', () => {
    window.localStorage.clear()
    createLocalBestScores(window.localStorage).record('order', 420)
    expect(createLocalBestScores(window.localStorage).get('order')).toBe(420)
  })

  it('läuft weiter, wenn der Speicher kaputte Daten enthält', () => {
    window.localStorage.setItem('gipfeliiq.best', '{kaputt')
    const store = createLocalBestScores(window.localStorage)
    expect(store.get('order')).toBe(0)
    expect(store.record('order', 10)).toBe(true)
  })
})

it('behält bessere Werte aus anderen Tabs auch für andere Modi', () => {
  localStorage.clear()
  const a = createLocalBestScores()
  const b = createLocalBestScores()
  a.record('order', 90)
  expect(b.record('order', 50)).toBe(false)
  b.record('map', 80)
  expect(createLocalBestScores().get('order')).toBe(90)
})
