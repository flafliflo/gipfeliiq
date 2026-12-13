import type { MatchQuestion, OrderQuestion, PlaceQuestion } from '../../content/types'

export const matchFixture: MatchQuestion = {
  id: 'm-test',
  prompt: 'Ordne die Hauptorte zu.',
  pairs: [
    { target: 'Tessin', answer: 'Bellinzona' },
    { target: 'Wallis', answer: 'Sitten' },
    { target: 'Graubünden', answer: 'Chur' },
    { target: 'Jura', answer: 'Delsberg' },
  ],
  decoy: 'Lugano',
}

export const countryFixture: MatchQuestion = {
  id: 'm-umriss',
  prompt: 'Welches Land ist das?',
  pictures: 'country',
  pairs: [
    { target: 'Italien', answer: 'Italien' },
    { target: 'Chile', answer: 'Chile' },
    { target: 'Japan', answer: 'Japan' },
    { target: 'Island', answer: 'Island' },
  ],
  decoy: 'Peru',
}

export const photoFixture: MatchQuestion = {
  id: 'm-foto',
  prompt: 'Welches Wahrzeichen ist das?',
  pictures: 'photo',
  pairs: [
    { target: 'Eiffelturm', answer: 'Eiffelturm' },
    { target: 'Atomium', answer: 'Atomium' },
    { target: 'Tower Bridge', answer: 'Tower Bridge' },
    { target: 'Taj Mahal', answer: 'Taj Mahal' },
  ],
  decoy: 'Petersdom',
}

export const placeFixture: PlaceQuestion = {
  id: 'p-test',
  name: 'Bern',
  hint: 'Bundesstadt',
  lat: 46.948,
  lon: 7.4474,
}

export const orderFixture: OrderQuestion = {
  id: 'o-test',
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

import type { Category } from '../../content/types'

const moreMatch = (n: number) => ({ ...matchFixture, id: `m-test-${n}`, pairs: matchFixture.pairs.map((p) => ({ ...p, target: `${p.target} ${n}` })) })

export const categoriesFixture: Category[] = [
  { id: 'kantone', name: 'Kantone', group: 'Schweiz', scope: 'schweiz', icon: 'Landmark', match: [matchFixture, moreMatch(2)], order: [], place: [] },
  { id: 'berge', name: 'Berge', group: 'Schweiz', scope: 'schweiz', icon: 'Mountain', match: [], order: [orderFixture], place: [placeFixture] },
  { id: 'weltraum', name: 'Weltraum', group: 'Wissen', scope: 'welt', icon: 'Rocket', match: [moreMatch(3)], order: [], place: [] },
]

import type { GameMaps } from '../../content/maps'

export const worldPlaceFixture: PlaceQuestion = { id: 'p-world', name: 'Nairobi', hint: 'Hauptstadt von Kenia', lat: -1.29, lon: 36.82, map: 'world' }

export const mapsFixture: GameMaps = {
  switzerland: { label: 'Karte der Schweiz', land: [outlineFixture], borders: [], lakes: [], bounds: outlineFixture, maxKm: 150 },
  world: {
    label: 'Weltkarte',
    land: [],
    borders: [],
    lakes: [],
    bounds: [
      [-56, -180],
      [72, 180],
    ],
    maxKm: 2000,
  },
}
