import { expect, it } from 'vitest'
import { browserStorage } from '../browser-storage'
import { createLocalProfile, createMemoryProfile } from '../profile'
import { emptyProfile } from '../../domain/profile'

function blocked(): never {
  throw new Error('gesperrt')
}

it('fängt schon den Zugriff auf localStorage ab', () => {
  const storage = browserStorage({ get localStorage() { return blocked() } })
  storage.setItem('name', 'Anna')
  expect(storage.getItem('name')).toBe('Anna')
  expect(browserStorage({ localStorage: storage })).toBe(storage)
})

it('behält bei gesperrtem Speicher den Stand der Sitzung', () => {
  for (const store of [createMemoryProfile(), createLocalProfile({ getItem: blocked, setItem: blocked })]) {
    store.record({ day: '2026-01-01', points: 99 })
    expect(store.get().points).toBe(99)
  }
})

it('prüft Profilfelder, Abzeichen und Datumswerte beim Laden', () => {
  const storage = browserStorage({ get localStorage() { return blocked() } })
  for (const raw of ['{', 'null', '{"points":-2,"categories":[1],"cleared":0.5,"badges":[]}']) {
    storage.setItem('gipfeliiq.profile', raw)
    expect(createLocalProfile(storage).get()).toEqual(emptyProfile())
  }
  storage.setItem('gipfeliiq.profile', JSON.stringify({
    badges: { first: '2026-03-01', missing: '2026-03-01', run: '2026-02-30' },
  }))
  const store = createLocalProfile(storage)
  expect(store.get().badges).toEqual({ first: '2026-03-01' })
  store.record({ day: '2026-03-01', points: 80 })
  expect(createLocalProfile(storage).get().points).toBe(80)
})
