import type { ModeId } from '../storage/best-scores'

export interface ModeInfo {
  id: ModeId
  name: string
  description: string
  /** Gefühlte Dauer, wie auf einem Wanderwegweiser */
  duration: string
}

export const modes: ModeInfo[] = [
  { id: 'match', name: 'Zuordnen', description: 'Kantone, Dialekt, Essen: bilde die richtigen Paare', duration: '3 min' },
  { id: 'map', name: 'Karte', description: 'Wo liegt’s? Tippe den Ort auf der Karte an', duration: '2 min' },
  { id: 'order', name: 'Reihenfolge', description: 'Was kam zuerst, was ist höher? Bring es in Ordnung', duration: '2 min' },
]
