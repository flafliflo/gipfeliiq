import { expect, it } from 'vitest'
import { createRoom, roomReducer, validState, type RoomRef, type AnswerDetail } from '../room'
import { mixParty } from '../party-pick'
import { createRng } from '../random'
import { categories } from '../../content/categories'
import { estimates } from '../../content/estimates'
import { bluffs } from '../../content/bluffs'
import { whoPrompts } from '../../content/who'

const quiz: RoomRef = { kind: 'match', categoryId: 'a', id: 'q' }
const bluff: RoomRef = { ...quiz, kind: 'bluff', party: { prompt: 'Ort?', answer: 'Bern', decoys: ['Zug','Chur','Basel'] } }
const estimate: RoomRef = { ...quiz, kind: 'estimate', party: { prompt: 'Wann?', answer: 100 } }
const who: RoomRef = { ...quiz, kind: 'who', party: { prompt: 'Wer?' } }
const person = (id: string) => ({ id, name: id, color: 'gold' })
function game(...questions: RoomRef[]) {
  let s = createRoom('ABCD', person('a'), { categoryIds: [], seconds: 20, count: 5, finale: true, party: true })
  for (const id of 'bcde') s = roomReducer(s, { type: 'join', player: person(id) })
  s = roomReducer(s, { type: 'start', questions, now: 0 })
  return {
    get state() { return s },
    answer(playerId: string, detail?: AnswerDetail, points = 999) {
      s = roomReducer(s, { type: 'answer', playerId, detail, points, index: s.index }, 100)
    },
    stake(playerId: string) { s = roomReducer(s, { type: 'stake', playerId, index: s.index, share: 100 }, 200) },
    reveal() { s = roomReducer(s, { type: 'reveal' }, 300) },
    next() { s = roomReducer(s, { type: 'next', now: 400 }) },
  }
}
it('teilt Ränge und belohnt Volltreffer', () => {
  const g = game(estimate)
  ;[101,99,100,105].forEach((value,i) => g.answer('abcd'[i], { kind: 'estimate', value }))
  g.reveal()
  expect(g.state.players.map(p => p.score)).toEqual([70,70,150,30,0])
  expect(g.state.players[2].stats?.closest).toBe(1)
})
it('wertet beide Mehrheiten', () => {
  const g = game(who)
  for (const id of 'abcd') g.answer(id, { kind: 'who', playerId: id < 'c' ? 'a' : 'd' })
  g.reveal()
  expect(g.state.players.map(p => p.score)).toEqual([50,50,50,50,0])
  expect(g.state.players[3].stats?.picked).toBe(2)
})
it('vereint Bluffs und sperrt eigene Stimmen und verspätete Antworten', () => {
  const g = game(bluff)
  for (const [id,text] of [['a','Zug'],['b','Züg!'],['c','BERN.']]) g.answer(id,{ kind: 'lie', text })
  g.reveal()
  const s = g.state
  expect(s.phase).toBe('vote')
  expect(s.options).toHaveLength(4)
  const option = s.options!.findIndex(o => o.text === 'Zug')
  expect(s.options![option].by).toEqual(['a','b'])
  g.answer('a',{ kind: 'vote', option })
  g.answer('d',{ kind: 'lie', text: 'Genf' })
  expect(g.state).toBe(s)
  g.answer('c',{ kind: 'vote', option })
  g.answer('a',{ kind: 'vote', option: s.options!.findIndex(o => o.text === 'Bern') })
  g.reveal()
  expect(g.state.players.map(p => p.score)).toEqual([150,50,0,0,0])
  expect(g.state.players[1].stats?.fooled).toBe(1)
  expect(g.state.players[2].stats?.fellFor).toBe(1)
})
it('wertet Einsätze erst bei der Auflösung', () => {
  const g = game(quiz,quiz)
  for (const id of 'bac') g.answer(id)
  g.reveal()
  expect(g.state.players[1].stats?.fastest).toBe(1)
  expect(g.state.players[4].stats?.missed).toBe(1)
  g.next()
  expect(g.state.phase).toBe('stake')
  for (const id of 'abcde') g.stake(id)
  expect(g.state.players[4].stake).toBe(50)
  g.answer('a',undefined,50)
  g.answer('b',undefined,49)
  g.answer('e')
  g.reveal()
  expect(g.state.players.map(p => p.score)).toEqual([250,49,0,0,150])
  expect(g.state.players.map(p => p.stakeWon)).toEqual([true,false,false,false,true])
})
it('prüft gespeicherte Runden', () => {
  const s = game(bluff,estimate,who).state
  expect(validState(s)).toBe(true)
  expect(validState({ ...s, options: [{ text: 'a', by: ['unknown'] }] })).toBe(false)
  for (const party of [{ prompt: 'a', answer: Infinity },{ prompt: 'a', answer: 1, decoys: ['a','b','c','d'] }])
    expect(validState({ ...s, questions: [{ ...estimate, party }] })).toBe(false)
})
it.each([1,2,3])('mischt für %i Personen', players => {
  const list = mixParty(Array<RoomRef>(20).fill(quiz), { categories, estimates, bluffs, whoPrompts },
    { players, categoryIds: [], rng: createRng(42), seen: [] })
  const mixed = list.filter((_,i) => i % 2 && i < 19)
  expect(new Set(mixed.map(q => q.id)).size).toBe(9)
  expect(new Set(mixed.map(q => q.kind)).size).toBe(players)
  expect(mixed.some(q => q.kind === 'who')).toBe(players === 3)
  expect(list.every((q,i) => i % 2 && i < 19 ? !!q.party : q === quiz)).toBe(true)
})

it('überspringt den zweiten Rang und zählt beide nächsten Tipps', () => {
  const g = game(estimate)
  ;[99,101,102,103,104].forEach((value,i) => g.answer('abcde'[i], { kind: 'estimate', value }))
  expect(g.state.players.map(p => p.score)).toEqual([100,100,50,30,10])
  expect(g.state.players.map(p => p.stats?.closest)).toEqual([1,1,0,0,0])
})

it('gibt keine Punkte für fünf einzelne Stimmen', () => {
  const g = game(who)
  for (const id of 'abcde') g.answer(id, { kind: 'who', playerId: id })
  expect(g.state.players.map(p => p.score)).toEqual([0,0,0,0,0])
})

it('wiederholt auch bei einer einzigen Kategorie lange keine Partyrunde', () => {
  const rng = createRng(7)
  const seen: string[] = []
  const first: string[] = []
  for (let round = 0; round < 10; round++) {
    const ids = mixParty(Array<RoomRef>(10).fill(quiz), { categories, estimates, bluffs, whoPrompts },
      { players: 4, categoryIds: ['afrika'], rng, seen }).filter(q => q.party)
    if (!round) first.push(...ids.filter(q => q.kind !== 'who').map(q => q.categoryId))
    seen.push(...ids.map(q => q.id))
  }
  expect(new Set(seen).size).toBe(seen.length)
  expect(new Set(first)).toEqual(new Set(['afrika']))
})
