Vorlage für eine Kategorie-Datei (src/content/categories/<id>.ts):

```ts
import type { Category } from '../types'

const category: Category = {
  id: 'kantone',
  name: 'Kantone & Hauptorte',
  group: 'Schweiz',
  scope: 'schweiz',
  icon: 'Landmark',
  match: [
    {
      id: 'kantone-m1',
      prompt: 'Welcher Hauptort gehört zu welchem Kanton?',
      pairs: [
        { target: 'Waadt', answer: 'Lausanne' },
        { target: 'Wallis', answer: 'Sitten' },
        { target: 'Tessin', answer: 'Bellinzona' },
        { target: 'Graubünden', answer: 'Chur' },
      ],
      decoy: 'Lugano',
    },
  ],
  order: [
    {
      id: 'kantone-o1',
      prompt: 'Ordne die Kantone nach Beitritt zur Eidgenossenschaft.',
      lowLabel: 'früher',
      highLabel: 'später',
      unit: '',
      items: [
        { label: 'Uri', value: 1291 },
        { label: 'Luzern', value: 1332 },
        { label: 'Bern', value: 1353 },
        { label: 'Aargau', value: 1803 },
        { label: 'Jura', value: 1979 },
      ],
    },
  ],
  place: [],
}

export default category
```
