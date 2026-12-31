import { ranking, teamNames, teamScores, type RoomState } from '../domain/room'

export function wonRoom(state: RoomState, playerId: string) {
  const participants = state.players.filter((p) => p.answered || p.score > 0)
  const mine = participants.find((p) => p.id === playerId)
  if (!mine || participants.length < 2) return false
  if (!state.settings.teams) return ranking(state)[0]?.id === playerId

  const team = mine.roundTeam ?? mine.team
  const [first, second] = teamScores(state)
  return team === teamNames[0] ? first >= second : team === teamNames[1] && second >= first
}
