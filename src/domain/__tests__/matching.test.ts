import { describe, expect, it } from 'vitest'
import type { MatchQuestion } from '../../content/types'
import { createRng } from '../random'
import { clearTarget, createMatch, isComplete, place, scoreMatch, unplacedAnswers } from '../matching'

const question: MatchQuestion = {
  id: 'm-test',
  category: 'Kantone',
  prompt: 'Ordne die Hauptorte zu.',
  pairs: [
    { target: 'Tessin', answer: 'Bellinzona' },
    { target: 'Wallis', answer: 'Sitten' },
    { target: 'Graubünden', answer: 'Chur' },
    { target: 'Jura', answer: 'Delsberg' },
  ],
  decoy: 'Lugano',
}

describe('matching', () => {
  it('startet mit allen 5 Antworten im Vorrat und leeren Zielen', () => {
    const state = createMatch(question, createRng(1))
    expect([...state.answers].sort()).toEqual(['Bellinzona', 'Chur', 'Delsberg', 'Lugano', 'Sitten'])
    expect(state.targets).toHaveLength(4)
    expect(unplacedAnswers(state)).toHaveLength(5)
    expect(isComplete(state)).toBe(false)
  })

  it('legt eine Antwort auf ein Ziel', () => {
    const state = place(createMatch(question, createRng(1)), 'Chur', 'Graubünden')
    expect(state.placements['Graubünden']).toBe('Chur')
    expect(unplacedAnswers(state)).not.toContain('Chur')
  })

  it('verschiebt eine bereits gelegte Antwort auf ein anderes Ziel', () => {
    let state = place(createMatch(question, createRng(1)), 'Chur', 'Graubünden')
    state = place(state, 'Chur', 'Wallis')
    expect(state.placements['Graubünden']).toBeNull()
    expect(state.placements['Wallis']).toBe('Chur')
  })

  it('schickt die verdrängte Antwort zurück in den Vorrat', () => {
    let state = place(createMatch(question, createRng(1)), 'Chur', 'Wallis')
    state = place(state, 'Sitten', 'Wallis')
    expect(state.placements['Wallis']).toBe('Sitten')
    expect(unplacedAnswers(state)).toContain('Chur')
  })

  it('leert ein Ziel', () => {
    let state = place(createMatch(question, createRng(1)), 'Chur', 'Wallis')
    state = clearTarget(state, 'Wallis')
    expect(state.placements['Wallis']).toBeNull()
    expect(unplacedAnswers(state)).toContain('Chur')
  })

  it('ist komplett, wenn alle Ziele belegt sind', () => {
    let state = createMatch(question, createRng(1))
    for (const pair of question.pairs) state = place(state, pair.answer, pair.target)
    expect(isComplete(state)).toBe(true)
  })

  it('gibt 25 Punkte pro richtigem Paar', () => {
    let state = createMatch(question, createRng(1))
    state = place(state, 'Bellinzona', 'Tessin')
    state = place(state, 'Chur', 'Graubünden')
    state = place(state, 'Lugano', 'Wallis')
    state = place(state, 'Sitten', 'Jura')
    const score = scoreMatch(question, state)
    expect(score.correct).toBe(2)
    expect(score.points).toBe(50)
    expect(score.results).toEqual({ Tessin: true, Graubünden: true, Wallis: false, Jura: false })
  })
})
