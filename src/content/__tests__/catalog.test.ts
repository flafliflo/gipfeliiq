import { expect, it } from 'vitest'
import { catalog } from '../catalog'
import { categories } from '../categories'
import { countryShapes } from '../country-shapes'
import { italy } from '../italy'
import { questionCount } from '../types'

it('hält den Katalog der Startseite aktuell', () => {
  const entries = categories.map(category => ({
    id: category.id,
    name: category.name,
    icon: category.icon,
    questions: questionCount(category),
  }))
  expect(catalog, 'Bitte npm run catalog ausführen').toEqual(entries)
})

it('zeigt auf der Startseite denselben Umriss von Italien wie im Spiel', () => {
  expect(italy).toEqual(countryShapes.Italien)
})
