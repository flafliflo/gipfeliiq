import { categories as all } from '../../content/categories'
import { createRng } from '../random'
import { describe, expect, it } from 'vitest'
import { colorfulMix, defaultSelection, filterByScope } from '../selection'

const cat = (id: string, scope: 'schweiz' | 'welt') => ({ id, scope })
const categories = [cat('kantone', 'schweiz'), cat('berge', 'schweiz'), cat('europa', 'welt'), cat('flaggen-welt', 'welt'), cat('film-serien', 'welt')]

describe('Kategorien-Auswahl', () => {
  it('nimmt die oft gespielten Kategorien, falls es welche gibt', () => {
    expect(defaultSelection(categories, ['europa', 'weg-gefallen', 'berge'], createRng(1))).toEqual(['europa', 'berge'])
  })

  it('mischt ohne Verlauf Schweiz und Welt', () => {
    const picked = defaultSelection(categories, [], createRng(1), 4)
    expect(picked).toHaveLength(4)
    expect(picked.filter((id) => id === 'kantone' || id === 'berge')).toHaveLength(2)
  })

  it('filtert nach Schweiz oder Welt', () => {
    expect(filterByScope(categories, 'schweiz').map((c) => c.id)).toEqual(['kantone', 'berge'])
    expect(filterByScope(categories, 'alle')).toHaveLength(5)
  })
})

it('mischt für 200 Seeds je drei Kategorien mit Bildern und Karte', () => {
  let previous: string[] = []
  for (let seed = 0; seed < 200; seed++) {
    const ids = colorfulMix(all, createRng(seed), previous)
    expect(defaultSelection(all, [], createRng(seed))).toEqual(colorfulMix(all, createRng(seed)))
    const picked = all.filter(c => ids.includes(c.id))
    expect(picked).toHaveLength(6)
    expect(picked.filter(c => c.scope === 'welt')).toHaveLength(3)
    expect(picked.some(c => c.match.some(q => q.pictures))).toBe(true)
    expect(picked.some(c => c.place.length)).toBe(true)
    expect(ids.some(id => !previous.includes(id))).toBe(true)
    previous = ids
  }
})
