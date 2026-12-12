// Geografie-Helfer für den Karten-Modus. Einfache equirektanguläre Projektion: für die
// Schweiz fast verzerrungsfrei, für die Weltkarte gut genug zum Zielen.

export interface LatLon {
  lat: number
  lon: number
}

export interface Point {
  x: number
  y: number
}

const EARTH_RADIUS_KM = 6371
export const MAX_DISTANCE_KM = 150
/** Auf der Weltkarte zählt ein grösserer Massstab */
export const WORLD_MAX_DISTANCE_KM = 2000

const toRad = (deg: number) => (deg * Math.PI) / 180

/** Luftlinie nach der Haversine-Formel. */
export function distanceKm(a: LatLon, b: LatLon): number {
  const dLat = toRad(b.lat - a.lat)
  const dLon = toRad(b.lon - a.lon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h))
}

/** 100 Punkte bei 0 km, linear bis 0 Punkte bei maxKm (Schweiz: 150 km). */
export function pointsForDistance(km: number, maxKm = MAX_DISTANCE_KM): number {
  return Math.max(0, Math.round(100 * (1 - km / maxKm)))
}

export interface Projection {
  width: number
  height: number
  toXY(point: LatLon): Point
  toLatLon(point: Point): LatLon
}

/** Equirektangulär mit cos(Breite)-Korrektur, eingepasst in die gegebene Breite. */
export function createProjection(outline: [number, number][], width: number, padding: number): Projection {
  const lats = outline.map(([lat]) => lat)
  const lons = outline.map(([, lon]) => lon)
  const minLat = Math.min(...lats)
  const maxLat = Math.max(...lats)
  const minLon = Math.min(...lons)
  const maxLon = Math.max(...lons)
  const kx = Math.cos(toRad((minLat + maxLat) / 2))
  const scale = (width - 2 * padding) / ((maxLon - minLon) * kx)
  const height = (maxLat - minLat) * scale + 2 * padding

  return {
    width,
    height,
    toXY: ({ lat, lon }) => ({
      x: padding + (lon - minLon) * kx * scale,
      y: padding + (maxLat - lat) * scale,
    }),
    toLatLon: ({ x, y }) => ({
      lat: maxLat - (y - padding) / scale,
      lon: minLon + (x - padding) / (kx * scale),
    }),
  }
}
