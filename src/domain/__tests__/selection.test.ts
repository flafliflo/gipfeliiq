import { describe, expect, it } from 'vitest'
import { defaultSelection, filterByScope } from '../selection'

const cat = (id: string, scope: 'schweiz' | 'welt') => ({ id, scope })
const categories = [cat('kantone', 'schweiz'), cat('berge', 'schweiz'), cat('europa', 'welt'), cat('flaggen-welt', 'welt'), cat('film-serien', 'welt')]

describe('Kategorien-Auswahl', () => {
  it('nimmt die oft gespielten Kategorien, falls es welche gibt', () => {
    expect(defaultSelection(categories, ['europa', 'weg-gefallen', 'berge'])).toEqual(['europa', 'berge'])
  })

  it('mischt ohne Verlauf Schweiz und Welt', () => {
    const picked = defaultSelection(categories, [], 4)
    expect(picked).toHaveLength(4)
    expect(picked.filter((id) => id === 'kantone' || id === 'berge')).toHaveLength(2)
  })

  it('filtert nach Schweiz oder Welt', () => {
    expect(filterByScope(categories, 'schweiz').map((c) => c.id)).toEqual(['kantone', 'berge'])
    expect(filterByScope(categories, 'alle')).toHaveLength(5)
  })
})
