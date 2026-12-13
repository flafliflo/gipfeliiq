import { describe, expect, it } from 'vitest'
import { createGameMaps, mapFor } from '../maps'

const maps = createGameMaps()

describe('Spielkarten', () => {
  it('nimmt für Ortsfragen ohne Angabe die Schweizer Karte', () => {
    expect(mapFor(maps, { id: 'p', name: 'Bern', hint: '', lat: 46.95, lon: 7.45 })).toBe(maps.switzerland)
  })

  it('nimmt für map: world die Weltkarte mit grösserem Massstab', () => {
    const map = mapFor(maps, { id: 'p', name: 'Nairobi', hint: '', lat: -1.29, lon: 36.82, map: 'world' })
    expect(map).toBe(maps.world)
    expect(map.maxKm).toBeGreaterThan(maps.switzerland.maxKm)
  })

  it('hat eine Weltkarte mit allen Kontinenten und ohne Antarktis', () => {
    expect(maps.world.land.length).toBeGreaterThan(50)
    const lats = maps.world.land.flat().map(([lat]) => lat)
    const lons = maps.world.land.flat().map(([, lon]) => lon)
    expect(Math.min(...lats)).toBeGreaterThan(-60)
    expect(Math.max(...lats)).toBeGreaterThan(70)
    expect(Math.min(...lons)).toBeLessThan(-170)
    expect(Math.max(...lons)).toBeGreaterThan(170)
  })

  it('zeichnet auf der Weltkarte Landesgrenzen zur Orientierung', () => {
    expect(maps.world.borders.length).toBeGreaterThan(100)
    expect(maps.switzerland.borders).toEqual([])
  })
})
