// Port für Echtzeit-Räume. Die App kennt nur dieses Interface; Adapter: Supabase, BroadcastChannel, Speicher (Tests).
import type { Player, RoomState } from '../domain/room'

export type RoomMessage =
  | { type: 'state'; state: RoomState }
  | { type: 'answer'; playerId: string; index: number; points: number }

export interface RoomHandlers {
  onMessage(message: RoomMessage): void
  /** Alle gerade anwesenden Spieler (inkl. sich selbst) */
  onPresence(players: Player[]): void
}

export interface RoomConnection {
  send(message: RoomMessage): void
  leave(): void
}

export interface RoomTransport {
  /** true = über das Internet (Supabase), false = nur Tabs im selben Browser */
  readonly online: boolean
  join(code: string, me: Player, handlers: RoomHandlers): RoomConnection
}
