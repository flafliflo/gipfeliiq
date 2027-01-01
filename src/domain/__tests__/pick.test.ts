import { describe, expect, it } from 'vitest'
import type { Category } from '../../content/types'
import { pickQuestions, resolveQuestion } from '../pick'
import { createRng } from '../random'

const match = (id: string) => ({ id, prompt: 'p', pairs: [], decoy: 'x' })
const order = (id: string) => ({ id, prompt: 'p', lowLabel: 'a', highLabel: 'b', unit: '', items: [] })
const place = (id: string) => ({ id, name: id, hint: 'h', lat: 46.5, lon: 8 })

const cats: Category[] = [
  { id: 'a', name: 'A', group: 'Schweiz', scope: 'schweiz', icon: 'Map', match: [match('a-m1'), match('a-m2'), match('a-m3')], order: [order('a-o1')], place: [] },
  { id: 'b', name: 'B', group: 'Schweiz', scope: 'schweiz', icon: 'Map', match: [], order: [], place: [place('b-p1'), place('b-p2')] },
  { id: 'c', name: 'C', group: 'Wissen', scope: 'welt', icon: 'Atom', match: [match('c-m1')], order: [], place: [] },
]

describe('pickQuestions', () => {
  it('zieht zuerst ungesehene Fragen, dann die älteste', () => {
    const seen = ['a-m2', 'a-m1']
    for (let seed = 0; seed < 200; seed++) {
      const picked = pickQuestions(cats, ['a'], 3, createRng(seed), undefined, seen)
      expect(picked.slice(0, 2).map(q => q.id).sort()).toEqual(['a-m3', 'a-o1'])
      expect(picked[2].id).toBe('a-m2')
    }
  })
  it('zieht die gewünschte Anzahl verschiedener Fragen aus den gewählten Kategorien', () => {
    const refs = pickQuestions(cats, ['a', 'b'], 5, createRng(1))
    expect(refs).toHaveLength(5)
    expect(new Set(refs.map((r) => r.id)).size).toBe(5)
    expect(refs.every((r) => r.categoryId !== 'c')).toBe(true)
  })

  it('verteilt die Fragen möglichst gleichmässig auf die Kategorien', () => {
    const refs = pickQuestions(cats, ['a', 'b'], 4, createRng(2))
    expect(refs.filter((r) => r.categoryId === 'a')).toHaveLength(2)
    expect(refs.filter((r) => r.categoryId === 'b')).toHaveLength(2)
  })

  it('nimmt höchstens so viele, wie es gibt', () => {
    expect(pickQuestions(cats, ['c'], 10, createRng(3))).toHaveLength(1)
  })

  it('kann auf eine Fragenart beschränken', () => {
    const refs = pickQuestions(cats, ['a', 'b'], 10, createRng(4), 'match')
    expect(refs).toHaveLength(3)
    expect(refs.every((r) => r.kind === 'match')).toBe(true)
  })
})

describe('resolveQuestion', () => {
  it('findet Kategorie und Frage zu einer Referenz', () => {
    const resolved = resolveQuestion(cats, { categoryId: 'b', kind: 'place', id: 'b-p2' })
    expect(resolved?.category.name).toBe('B')
    expect(resolved?.question.id).toBe('b-p2')
    expect(resolveQuestion(cats, { categoryId: 'b', kind: 'place', id: 'nix' })).toBeNull()
  })
})
