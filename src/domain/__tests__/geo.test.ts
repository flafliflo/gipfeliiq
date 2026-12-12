import { describe, expect, it } from 'vitest'
import { WORLD_MAX_DISTANCE_KM, createProjection, distanceKm, pointsForDistance } from '../geo'

const bern = { lat: 46.948, lon: 7.4474 }
const zurich = { lat: 47.3769, lon: 8.5417 }

describe('geo', () => {
  it('berechnet die Luftlinie Bern–Zürich (ca. 95 km)', () => {
    expect(distanceKm(bern, zurich)).toBeGreaterThan(90)
    expect(distanceKm(bern, zurich)).toBeLessThan(100)
    expect(distanceKm(bern, bern)).toBe(0)
  })

  it('gibt 100 Punkte für einen Volltreffer und 0 ab 150 km', () => {
    expect(pointsForDistance(0)).toBe(100)
    expect(pointsForDistance(75)).toBe(50)
    expect(pointsForDistance(150)).toBe(0)
    expect(pointsForDistance(400)).toBe(0)
  })

  it('rechnet auf der Weltkarte mit einem grösseren Massstab (0 Punkte ab 2000 km)', () => {
    expect(pointsForDistance(0, WORLD_MAX_DISTANCE_KM)).toBe(100)
    expect(pointsForDistance(1000, WORLD_MAX_DISTANCE_KM)).toBe(50)
    expect(pointsForDistance(2500, WORLD_MAX_DISTANCE_KM)).toBe(0)
  })

  it('projiziert hin und zurück auf denselben Ort', () => {
    const outline: [number, number][] = [
      [45.8, 5.9],
      [47.8, 5.9],
      [47.8, 10.5],
      [45.8, 10.5],
    ]
    const projection = createProjection(outline, 1000, 20)
    const point = projection.toXY(bern)
    expect(point.x).toBeGreaterThan(20)
    expect(point.y).toBeGreaterThan(20)
    const back = projection.toLatLon(point)
    expect(back.lat).toBeCloseTo(bern.lat, 6)
    expect(back.lon).toBeCloseTo(bern.lon, 6)
  })

  it('setzt Norden oben (grössere Breite = kleineres y) und hält das Seitenverhältnis', () => {
    const outline: [number, number][] = [
      [45.8, 5.9],
      [47.8, 10.5],
    ]
    const projection = createProjection(outline, 1000, 0)
    expect(projection.toXY(zurich).y).toBeLessThan(projection.toXY(bern).y)
    // Schweiz ist breiter als hoch
    expect(projection.height).toBeLessThan(projection.width)
    expect(projection.height).toBeGreaterThan(projection.width * 0.5)
  })
})
