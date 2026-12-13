import { describe, expect, it } from 'vitest'
import { createRng, sample, seedFrom, shuffle } from '../random'

describe('random', () => {
  it('liefert mit gleichem Seed dieselbe Folge', () => {
    const a = createRng(42)
    const b = createRng(42)
    expect([a(), a(), a()]).toEqual([b(), b(), b()])
  })

  it('liefert Zahlen zwischen 0 und 1', () => {
    const rng = createRng(1)
    for (let i = 0; i < 100; i++) {
      const n = rng()
      expect(n).toBeGreaterThanOrEqual(0)
      expect(n).toBeLessThan(1)
    }
  })

  it('mischt ohne Elemente zu verlieren und ohne das Original zu ändern', () => {
    const input = [1, 2, 3, 4, 5]
    const result = shuffle(input, createRng(7))
    expect([...result].sort()).toEqual([1, 2, 3, 4, 5])
    expect(input).toEqual([1, 2, 3, 4, 5])
  })

  it('zieht n verschiedene Elemente, höchstens so viele wie vorhanden', () => {
    expect(sample([1, 2, 3, 4, 5, 6], 5, createRng(3))).toHaveLength(5)
    expect(new Set(sample([1, 2, 3, 4, 5, 6], 5, createRng(3))).size).toBe(5)
    expect(sample([1, 2], 5, createRng(3))).toHaveLength(2)
  })
})

describe('seedFrom', () => {
  it('macht aus demselben Text immer denselben Seed, aus anderem Text einen anderen', () => {
    expect(seedFrom('ABCD:0')).toBe(seedFrom('ABCD:0'))
    expect(seedFrom('ABCD:0')).not.toBe(seedFrom('ABCD:1'))
    expect(Number.isInteger(seedFrom('x'))).toBe(true)
  })
})
