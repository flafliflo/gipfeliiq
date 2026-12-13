import { describe, expect, it } from 'vitest'
import { createLocalPlayStats, createMemoryPlayStats } from '../play-stats'

function fakeStorage(): Storage {
  const data = new Map<string, string>()
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
    clear: () => data.clear(),
    key: () => null,
    get length() {
      return data.size
    },
  }
}

describe('PlayStats', () => {
  it('zählt, wie oft Kategorien gespielt werden, und nennt die häufigsten zuerst', () => {
    const stats = createMemoryPlayStats()
    stats.record(['berge'])
    stats.record(['berge', 'flaggen-welt'])
    stats.record(['europa'])
    stats.record(['flaggen-welt'])
    stats.record(['berge'])
    expect(stats.favorites(2)).toEqual(['berge', 'flaggen-welt'])
    expect(stats.favorites(10)).toEqual(['berge', 'flaggen-welt', 'europa'])
  })

  it('merkt sich die Zahlen im Browser', () => {
    const storage = fakeStorage()
    createLocalPlayStats(storage).record(['kantone', 'kantone'])
    expect(createLocalPlayStats(storage).favorites(1)).toEqual(['kantone'])
  })

  it('übersteht kaputte Daten', () => {
    const storage = fakeStorage()
    storage.setItem('gipfeliiq.plays', '{kaputt')
    expect(createLocalPlayStats(storage).favorites(3)).toEqual([])
  })
})
