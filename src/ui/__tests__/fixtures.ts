import type { MatchQuestion, OrderQuestion, PlaceQuestion } from '../../content/types'

export const matchFixture: MatchQuestion = {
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

export const placeFixture: PlaceQuestion = {
  id: 'p-test',
  category: 'Städte',
  name: 'Bern',
  hint: 'Bundesstadt',
  lat: 46.948,
  lon: 7.4474,
}

export const orderFixture: OrderQuestion = {
  id: 'o-test',
  category: 'Berge',
  prompt: 'Sortiere die Berge nach Höhe.',
  lowLabel: 'tiefer',
  highLabel: 'höher',
  unit: 'm ü. M.',
  items: [
    { label: 'Rigi', value: 1798 },
    { label: 'Pilatus', value: 2128 },
    { label: 'Säntis', value: 2502 },
    { label: 'Eiger', value: 3967 },
    { label: 'Matterhorn', value: 4478 },
  ],
}

export const outlineFixture: [number, number][] = [
  [45.82, 5.96],
  [47.8, 5.96],
  [47.8, 10.49],
  [45.82, 10.49],
]
