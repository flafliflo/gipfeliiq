import { MAX_DISTANCE_KM, WORLD_MAX_DISTANCE_KM } from '../domain/geo'
import { swissLakes, switzerlandOutline } from './switzerland'
import type { PlaceQuestion } from './types'
import { worldBorders, worldLand } from './world'

export interface Lake {
  name: string
  outline: [number, number][]
}

/** Eine Spielkarte: was gezeichnet wird, welcher Ausschnitt und wie streng gezählt wird. */
export interface GameMap {
  /** Für Screenreader, z. B. „Karte der Schweiz“ */
  label: string
  /** Landflächen als [Breite, Länge]-Ringe */
  land: [number, number][][]
  /** Landesgrenzen als offene Linien (Orientierung) */
  borders: [number, number][][]
  lakes: Lake[]
  /** Punkte, die den sichtbaren Ausschnitt aufspannen */
  bounds: [number, number][]
  /** Ab dieser Distanz gibt es 0 Punkte */
  maxKm: number
}

export interface GameMaps {
  switzerland: GameMap
  world: GameMap
}

export function createGameMaps(): GameMaps {
  return {
    switzerland: {
      label: 'Karte der Schweiz',
      land: [switzerlandOutline],
      borders: [],
      lakes: swissLakes,
      bounds: switzerlandOutline,
      maxKm: MAX_DISTANCE_KM,
    },
    world: {
      label: 'Weltkarte',
      land: worldLand,
      borders: worldBorders,
      lakes: [],
      // Ausschnitt ohne Antarktis und hohe Arktis, damit die bewohnten Gebiete gross genug sind
      bounds: [
        [-56, -170],
        [75, 180],
      ],
      maxKm: WORLD_MAX_DISTANCE_KM,
    },
  }
}

/** Welche Karte zu einer Ortsfrage gehört. */
export function mapFor(maps: GameMaps, question: PlaceQuestion): GameMap {
  return question.map === 'world' ? maps.world : maps.switzerland
}
