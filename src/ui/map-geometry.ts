import type { GameMap } from '../content/maps'
import { createProjection, type Point, type Projection } from '../domain/geo'

export const MAP_WIDTH = 1000

export interface MapGeometry {
  projection: Projection
  /** Alle Landflächen als ein SVG-Pfad */
  land: string
  /** Landesgrenzen als ein SVG-Pfad aus offenen Linien */
  borders: string
  lakes: { name: string; d: string }[]
}

export function toPath(points: Point[]): string {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + 'Z'
}

/** Projektion und Pfade einer Spielkarte (einmal pro Karte berechnen). */
export function mapGeometry(map: GameMap): MapGeometry {
  const projection = createProjection(map.bounds, MAP_WIDTH, 24)
  const ring = (r: [number, number][]) => toPath(r.map(([lat, lon]) => projection.toXY({ lat, lon })))
  return {
    projection,
    land: map.land.map(ring).join(' '),
    borders: map.borders.map((line) => toPath(line.map(([lat, lon]) => projection.toXY({ lat, lon }))).slice(0, -1)).join(' '),
    lakes: map.lakes.map((lake) => ({ name: lake.name, d: ring(lake.outline) })),
  }
}
