import { createRng, seedFrom, shuffle } from './random'
import type { RoomState, RoomPlayer, RoomRef } from './room'
import { emptyStats } from './stats'

export type PartyKind = 'estimate' | 'bluff' | 'who'
export interface Party {
  prompt: string
  unit?: string
  answer?: number | string
  decoys?: string[]
}
export interface Option { text: string; by: string[] }

export function isParty(ref: RoomRef): ref is Extract<RoomRef, { kind: PartyKind }> {
  return ref.kind === 'estimate' || ref.kind === 'bluff' || ref.kind === 'who'
}

export function shortText(value: unknown, limit = 200): value is string {
  return typeof value === 'string' && !!value.trim() && value.length <= limit
}

export function validRef(q: RoomRef) {
  if (!q || !shortText(q.id, 300) || typeof q.categoryId !== 'string' || q.categoryId.length > 100) return false
  if (!isParty(q)) return ['match','order','place'].includes(q.kind) && q.party === undefined
  const p = q.party
  return !!p && shortText(p.prompt, 500) && (p.unit === undefined || shortText(p.unit, 60))
    && (p.decoys === undefined || (Array.isArray(p.decoys) && p.decoys.length <= 3 && p.decoys.every(d => shortText(d))))
    && (q.kind === 'estimate' ? Number.isFinite(p.answer) : q.kind === 'bluff' ? shortText(p.answer) : p.answer === undefined)
}

export const clean = (text: string) => text.trim().replace(/\s+/g, ' ')
export const normalize = (text: string) => text.normalize('NFD').toLowerCase().replace(/[\p{M}\p{P}\s]/gu, '')
export const stakePoints = (score: number, share: number) => Math.round(Math.max(score, 50) * share / 100)

export function bluffOptions(state: RoomState, party: Party) {
  const truth = String(party.answer)
  const key = normalize(truth)
  const options = new Map<string, Option>([[key, { text: truth, by: [] }]])
  for (const { id, lastAnswer } of state.players) {
    if (lastAnswer?.kind !== 'lie') continue
    const text = lastAnswer.text
    const k = normalize(text)
    if (k === key) continue
    const option: Option = options.get(k) ?? { text, by: [] }
    option.by.push(id)
    options.set(k, option)
  }
  for (const text of party.decoys ?? []) {
    if (options.size >= 4) break
    const k = normalize(text)
    if (!options.has(k)) options.set(k, { text, by: [] })
  }
  return shuffle([...options.values()], createRng(seedFrom((state.roundId ?? '') + state.index)))
}

export function guesses(players: RoomPlayer[], solution: number) {
  return players.flatMap(player => player.lastAnswer?.kind === 'estimate'
    ? [{ player, value: player.lastAnswer.value, distance: Math.abs(player.lastAnswer.value - solution) }] : [])
    .sort((a,b) => a.distance - b.distance)
}

export function nominations(players: RoomPlayer[]) {
  return players.map(player => ({ player, voters: players.filter(p =>
    p.lastAnswer?.kind === 'who' && p.lastAnswer.playerId === player.id) }))
    .sort((a,b) => b.voters.length - a.voters.length)
}

export function scoreParty(state: RoomState) {
  const ref = state.questions[state.index]
  const guessesByDistance = ref.kind === 'estimate' ? guesses(state.players, Number(ref.party.answer)) : []
  const counts = ref.kind === 'who' ? nominations(state.players) : []
  const votes = state.players.map(p => p.lastAnswer?.kind === 'vote' ? state.options?.[p.lastAnswer.option] : undefined)
  return state.players.map((p,i) => {
    const stats = { ...p.stats ?? emptyStats }
    let points = 0
    const answer = p.lastAnswer
    if (ref.kind === 'estimate' && answer?.kind === 'estimate') {
      const distance = Math.abs(answer.value - Number(ref.party?.answer))
      const rank = guessesByDistance.findIndex(g => g.distance === distance)
      points = ([100,70,50,30][rank] ?? 10) + (distance === 0 ? 50 : 0)
      if (!rank && guessesByDistance.length >= 2) stats.closest++
    }
    if (ref.kind === 'who') {
      stats.picked += counts.find(c => c.player === p)!.voters.length
      if (answer?.kind === 'who' && counts[0].voters.length >= 2 &&
        counts.some(c => c.player.id === answer.playerId && c.voters.length === counts[0].voters.length)) points = 50
    }
    if (ref.kind === 'bluff') {
      const fooled = votes.filter(o => o?.by.includes(p.id)).length
      stats.fooled += fooled
      if (votes[i]?.by.length) stats.fellFor++
      points = fooled * 50 + (votes[i]?.text === ref.party?.answer ? 100 : 0)
    }
    return { ...p, stats, score: p.score + points, lastPoints: answer || points ? points : null }
  })
}
