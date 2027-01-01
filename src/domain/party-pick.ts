import type { Category } from '../content/types'
import type { EstimatePrompt } from '../content/estimates'
import type { BluffPrompt } from '../content/bluffs'
import { normalize, type PartyKind } from './party'
import { shuffle, type Rng } from './random'
import type { RoomRef } from './room'

export interface PartySources {
  categories: Category[]
  estimates: EstimatePrompt[]
  bluffs: BluffPrompt[]
  whoPrompts: string[]
}

interface Options {
  categoryIds: string[]
  players: number
  rng: Rng
  seen: readonly string[]
}

export function mixParty(quiz: RoomRef[], sources: PartySources, { categoryIds, players, rng, seen }: Options) {
  if (quiz.length < 3) return quiz
  const categories = new Map(sources.categories.map(c => [c.id,c]))
  const pools: Record<PartyKind, RoomRef[]> = { estimate: [], who: [], bluff: [] }
  for (const { categoryId, questionId, unit, ask, items } of sources.estimates) {
    const q = categories.get(categoryId)?.order.find(q => q.id === questionId)
    for (const label of items) {
      const item = q?.items.find(i => i.label === label)
      if (item) pools.estimate.push({ categoryId, id: questionId + ':' + label, kind: 'estimate',
        party: { prompt: ask.replace('{x}', label), unit, answer: item.value } })
    }
  }
  for (const { categoryId, questionId, ask, targets } of sources.bluffs) {
    const q = categories.get(categoryId)?.match.find(q => q.id === questionId)
    if (!q) continue
    for (const target of targets) {
      const answer = q.pairs.find(p => p.target === target)?.answer
      if (!answer) continue
      const decoys = shuffle([...q.pairs.map(p => p.answer), q.decoy].filter(a => normalize(a) !== normalize(answer)), rng).slice(0,3)
      pools.bluff.push({ categoryId, id: questionId + ':' + target, kind: 'bluff',
        party: { prompt: ask.replace('{x}', target), answer, decoys } })
    }
  }
  pools.who = sources.whoPrompts.map((prompt,i) => ({ kind: 'who', categoryId: 'who', id: 'who:' + i, party: { prompt } }))
  const ages = new Map(seen.map((id,i) => [id,i + 1]))
  // Neues zuerst, am liebsten aus den gewählten Kategorien. Lieber ein anderes Thema als eine Wiederholung.
  const tier = (q: RoomRef) => ages.has(q.id) ? 2 : categoryIds.includes(q.categoryId) ? 0 : 1
  const cycle: PartyKind[] = ['estimate']
  if (players >= 3) cycle.push('who')
  if (players >= 2) cycle.push('bluff')
  for (const kind of cycle) pools[kind] = shuffle(pools[kind], rng).sort((a,b) =>
    tier(a) - tier(b) || (ages.get(a.id) ?? 0) - (ages.get(b.id) ?? 0))
  let cursor = Math.floor(rng() * cycle.length)
  let year = rng() < .5
  const used = new Set<string>()
  return quiz.map((q,i) => {
    if (!(i % 2) || i === quiz.length - 1) return q
    for (let attempt = 0; attempt < cycle.length; attempt++) {
      const kind = cycle[cursor++ % cycle.length]
      const pool = pools[kind].filter(r => !used.has(r.party!.prompt) && !used.has(r.id))
      if (!pool.length) continue
      const pick = kind === 'estimate' ? pool.find(r => tier(r) === tier(pool[0]) && (r.party?.unit === 'Jahr') === year) ?? pool[0] : pool[0]
      if (kind === 'estimate') year = pick.party?.unit !== 'Jahr'
      used.add(pick.party!.prompt)
      used.add(pick.id)
      return pick
    }
    return q
  })
}
