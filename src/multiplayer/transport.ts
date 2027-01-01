// Port für Echtzeit-Räume. Die App kennt nur dieses Interface; Adapter: Supabase, BroadcastChannel, Speicher (Tests).
import type { AnswerDetail, Bet, Stake, Player, RoomState, Team } from '../domain/room'
import type { Reaction } from './reactions'

export interface Presence extends Player {
  host?: boolean
  screen?: boolean
}

export type RoomMessage =
  | Bet
  | (Stake & { roundId?: string })
  | { type: 'reaction'; playerId: string; reaction: Reaction }
  | { type: 'state'; handover?: boolean; sentAt?: number; state: RoomState }
  | { type: 'team'; playerId: string; team: Team }
  | { type: 'leave'; playerId: string }
  /** Nachfrage vor einer Übernahme: Der Host schickt den Stand, alle anderen melden sich nur. */
  | { type: 'sync' }
  | { type: 'pong' }
  | { type: 'answer'; roundId?: string; joker?: boolean; playerId: string; index: number; points: number; detail?: AnswerDetail }
  /** Zwischenstand beim Spielen; im Modus „abwechselnd“ schauen die anderen live zu */
  | { type: 'draft'; playerId: string; index: number; detail: AnswerDetail }

export interface RoomHandlers {
  onStatus(online: boolean): void
  onMessage(message: RoomMessage): void
  /** Alle gerade anwesenden Spieler (inkl. sich selbst) */
  onPresence(players: Presence[]): void
}

export interface RoomConnection {
  send(message: RoomMessage): void
  setHost(host: boolean): void
  leave(): void
}

export interface RoomTransport {
  /** true = über das Internet (Supabase), false = nur Tabs im selben Browser */
  readonly online: boolean
  join(code: string, me: Presence, handlers: RoomHandlers): RoomConnection
}
