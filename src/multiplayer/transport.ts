// Port für Echtzeit-Räume. Die App kennt nur dieses Interface; Adapter: Supabase, BroadcastChannel, Speicher (Tests).
import type { AnswerDetail, Player, RoomState, Team } from '../domain/room'
import type { Reaction } from './reactions'

export type RoomMessage =
  | { type: 'reaction'; playerId: string; reaction: Reaction }
  | { type: 'state'; state: RoomState }
  | { type: 'team'; playerId: string; team: Team }
  | { type: 'answer'; joker?: boolean; playerId: string; index: number; points: number; detail?: AnswerDetail }
  /** Zwischenstand beim Spielen; im Modus „abwechselnd“ schauen die anderen live zu */
  | { type: 'draft'; playerId: string; index: number; detail: AnswerDetail }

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
