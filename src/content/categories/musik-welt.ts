import type { Category, MatchQuestion, OrderQuestion } from '../types'

type P = [string, string]

const match = (n: number, prompt: string, pairs: P[], decoy: string): MatchQuestion => ({
  id: `musik-welt-m${n}`,
  prompt,
  pairs: pairs.map(([target, answer]) => ({ target, answer })),
  decoy,
})

const order = (
  n: number,
  prompt: string,
  lowLabel: string,
  highLabel: string,
  unit: string,
  items: [string, number][],
): OrderQuestion => ({
  id: `musik-welt-o${n}`,
  prompt,
  lowLabel,
  highLabel,
  unit,
  items: items.map(([label, value]) => ({ label, value })),
})

const category: Category = {
  id: 'musik-welt',
  name: 'Musik weltweit',
  group: 'Freizeit',
  scope: 'welt',
  icon: 'Music',
  match: [
    match(1, 'Aus welchem Land stammt die Band?', [
      ['The Beatles', 'England'],
      ['ABBA', 'Schweden'],
      ['U2', 'Irland'],
      ['AC/DC', 'Australien'],
    ], 'Kanada'),
    match(2, 'Welche Band kommt aus welchem Land?', [
      ['Kraftwerk', 'Deutschland'],
      ['Sigur Rós', 'Island'],
      ['Nightwish', 'Finnland'],
      ['Daft Punk', 'Frankreich'],
    ], 'Norwegen'),
    match(3, 'Woher kommen diese Musikerinnen und Bands?', [
      ['Metallica', 'USA'],
      ['The Rolling Stones', 'England'],
      ['Roxette', 'Schweden'],
      ['Bob Marley', 'Jamaika'],
    ], 'Kanada'),
    match(4, 'Aus welcher Stadt stammen diese Schweizer Bands?', [
      ['Gotthard', 'Lugano'],
      ['Krokus', 'Solothurn'],
      ['Yello', 'Zürich'],
      ['Züri West', 'Bern'],
    ], 'Basel'),
    match(5, 'Aus welchem Land kommt der Star?', [
      ['Shakira', 'Kolumbien'],
      ['Björk', 'Island'],
      ['Bob Marley', 'Jamaika'],
      ['Fela Kuti', 'Nigeria'],
    ], 'Südafrika'),
    match(6, 'Welcher Komponist gehört zu welchem Land?', [
      ['Edvard Grieg', 'Norwegen'],
      ['Antonín Dvořák', 'Tschechien'],
      ['Jean Sibelius', 'Finnland'],
      ['Frédéric Chopin', 'Polen'],
    ], 'Dänemark'),
    match(7, 'Aus welchem Land stammt der Komponist?', [
      ['Johann Sebastian Bach', 'Deutschland'],
      ['Antonio Vivaldi', 'Italien'],
      ['Joseph Haydn', 'Österreich'],
      ['Franz Liszt', 'Ungarn'],
    ], 'Polen'),
    match(8, 'Welcher Komponist kommt aus welchem Land?', [
      ['Maurice Ravel', 'Frankreich'],
      ['Wolfgang Amadeus Mozart', 'Österreich'],
      ['Giuseppe Verdi', 'Italien'],
      ['Richard Wagner', 'Deutschland'],
    ], 'Spanien'),
    match(9, 'Wer komponierte diese Opern?', [
      ['Die Zauberflöte', 'Mozart'],
      ['Carmen', 'Bizet'],
      ['Aida', 'Verdi'],
      ['Tosca', 'Puccini'],
    ], 'Wagner'),
    match(10, 'Welche Oper stammt von welchem Komponisten?', [
      ['Der Barbier von Sevilla', 'Rossini'],
      ['Madama Butterfly', 'Puccini'],
      ['Rigoletto', 'Verdi'],
      ['Hänsel und Gretel', 'Humperdinck'],
    ], 'Mozart'),
    match(11, 'Welches Werk schrieb welcher Komponist?', [
      ['Antonio Vivaldi', 'Die vier Jahreszeiten'],
      ['Pjotr Tschaikowski', 'Schwanensee'],
      ['Bedřich Smetana', 'Die Moldau'],
      ['Maurice Ravel', 'Boléro'],
    ], 'Peer Gynt'),
    match(12, 'Welches berühmte Werk gehört zu welchem Komponisten?', [
      ['Ludwig van Beethoven', '9. Sinfonie'],
      ['Johann Sebastian Bach', 'Matthäus-Passion'],
      ['Georg Friedrich Händel', 'Messias'],
      ['Joseph Haydn', 'Die Schöpfung'],
    ], 'Die Planeten'),
    match(13, 'Von wem stammt dieses Orchesterwerk?', [
      ['Edvard Grieg', 'Peer Gynt'],
      ['Gustav Holst', 'Die Planeten'],
      ['Carl Orff', 'Carmina Burana'],
      ['Modest Mussorgski', 'Bilder einer Ausstellung'],
    ], 'Der Feuervogel'),
    match(14, 'Welcher Komponist schrieb welches Stück?', [
      ['Gioachino Rossini', 'Wilhelm Tell'],
      ['George Gershwin', 'Rhapsody in Blue'],
      ['Johann Strauss (Sohn)', 'An der schönen blauen Donau'],
      ['Antonín Dvořák', 'Aus der Neuen Welt'],
    ], 'Boléro'),
    match(15, 'Welches Stück gehört zu welchem Komponisten?', [
      ['Franz Schubert', 'Forellenquintett'],
      ['Claude Debussy', 'Clair de Lune'],
      ['Richard Wagner', 'Der Ring des Nibelungen'],
      ['Arthur Honegger', 'Pacific 231'],
    ], 'Carmina Burana'),
    match(16, 'Zu welcher Instrumentenfamilie gehört das Instrument?', [
      ['Geige', 'Streichinstrumente'],
      ['Klarinette', 'Holzblasinstrumente'],
      ['Trompete', 'Blechblasinstrumente'],
      ['Triangel', 'Schlaginstrumente'],
    ], 'Tasteninstrumente'),
    match(17, 'Welches Instrument gehört in welche Familie?', [
      ['Cello', 'Streichinstrumente'],
      ['Oboe', 'Holzblasinstrumente'],
      ['Posaune', 'Blechblasinstrumente'],
      ['Pauke', 'Schlaginstrumente'],
    ], 'Zupfinstrumente'),
    match(18, 'Ordne die Instrumente ihrer Familie zu.', [
      ['Bratsche', 'Streichinstrumente'],
      ['Fagott', 'Holzblasinstrumente'],
      ['Tuba', 'Blechblasinstrumente'],
      ['Xylofon', 'Schlaginstrumente'],
    ], 'Tasteninstrumente'),
    match(19, 'Aus welchem Land stammt das Instrument?', [
      ['Alphorn', 'Schweiz'],
      ['Sitar', 'Indien'],
      ['Balalaika', 'Russland'],
      ['Didgeridoo', 'Australien'],
    ], 'Irland'),
    match(20, 'Welches Instrument ist in welchem Land zuhause?', [
      ['Alphorn', 'Schweiz'],
      ['Bouzouki', 'Griechenland'],
      ['Balalaika', 'Russland'],
      ['Sitar', 'Indien'],
    ], 'Türkei'),
    match(21, 'In welchem Land entstand dieser Musikstil?', [
      ['Reggae', 'Jamaika'],
      ['Tango', 'Argentinien'],
      ['Fado', 'Portugal'],
      ['K-Pop', 'Südkorea'],
    ], 'Mexiko'),
    match(22, 'Welcher Musikstil gehört zu welchem Land?', [
      ['Flamenco', 'Spanien'],
      ['Samba', 'Brasilien'],
      ['Reggae', 'Jamaika'],
      ['Fado', 'Portugal'],
    ], 'Kuba'),
  ],
  order: [
    order(1, 'Ordne die Komponisten nach ihrem Geburtsjahr.', 'früher', 'später', '', [
      ['Johann Sebastian Bach', 1685],
      ['Wolfgang Amadeus Mozart', 1756],
      ['Frédéric Chopin', 1810],
      ['Pjotr Tschaikowski', 1840],
      ['George Gershwin', 1898],
    ]),
    order(2, 'Ordne die Bands nach ihrer Gründung.', 'früher', 'später', '', [
      ['The Beatles', 1960],
      ['Queen', 1970],
      ['U2', 1976],
      ['Metallica', 1981],
      ['Daft Punk', 1993],
    ]),
    order(3, 'Ordne die Opern nach der Uraufführung.', 'früher', 'später', '', [
      ['Die Zauberflöte', 1791],
      ['Der Barbier von Sevilla', 1816],
      ['Aida', 1871],
      ['Tosca', 1900],
      ['Turandot', 1926],
    ]),
    order(4, 'Ordne die Komponisten nach ihrem Todesjahr.', 'früher', 'später', '', [
      ['Wolfgang Amadeus Mozart', 1791],
      ['Ludwig van Beethoven', 1827],
      ['Frédéric Chopin', 1849],
      ['Giuseppe Verdi', 1901],
      ['Maurice Ravel', 1937],
    ]),
    order(5, 'Ordne die Werke nach ihrer Entstehung.', 'früher', 'später', '', [
      ['Die vier Jahreszeiten', 1725],
      ['Die Schöpfung', 1798],
      ['Die Moldau', 1874],
      ['Boléro', 1928],
      ['Carmina Burana', 1937],
    ]),
    order(6, 'Ordne die Tonträger nach ihrer Erfindung.', 'früher', 'später', '', [
      ['Phonograph', 1877],
      ['Schallplatte (Grammophon)', 1887],
      ['Kompaktkassette', 1963],
      ['CD', 1982],
      ['Spotify', 2008],
    ]),
    order(7, 'Ordne die Festivals nach ihrer Gründung.', 'früher', 'später', '', [
      ['Lucerne Festival', 1938],
      ['Montreux Jazz Festival', 1967],
      ['Woodstock', 1969],
      ['Open Air St. Gallen', 1977],
      ['Coachella', 1999],
    ]),
    order(8, 'Ordne die Stars nach ihrem Geburtsjahr.', 'früher', 'später', '', [
      ['Elvis Presley', 1935],
      ['Bob Marley', 1945],
      ['Michael Jackson', 1958],
      ['Björk', 1965],
      ['Billie Eilish', 2001],
    ]),
  ],
  place: [],
}

export default category
