import { MAX_DISTANCE_KM } from '../domain/geo'
import type { GameMap } from './maps'
import { swissLakes, switzerlandOutline } from './switzerland'

export const swissMap: GameMap = {
  label: 'Karte der Schweiz',
  land: [switzerlandOutline],
  borders: [],
  lakes: swissLakes,
  bounds: switzerlandOutline,
  maxKm: MAX_DISTANCE_KM,
}
