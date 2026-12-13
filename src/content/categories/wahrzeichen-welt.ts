import type { Category, MatchQuestion, OrderQuestion } from '../types'

const m = (n: number, prompt: string, pairs: [string, string][], decoy: string): MatchQuestion => ({
  id: `wahrzeichen-welt-m${n}`,
  prompt,
  pairs: pairs.map(([target, answer]) => ({ target, answer })),
  decoy,
})

const o = (
  n: number,
  prompt: string,
  lowLabel: string,
  highLabel: string,
  unit: string,
  items: [string, number][],
): OrderQuestion => ({
  id: `wahrzeichen-welt-o${n}`,
  prompt,
  lowLabel,
  highLabel,
  unit,
  items: items.map(([label, value]) => ({ label, value })),
})

const category: Category = {
  id: 'wahrzeichen-welt',
  name: 'Wahrzeichen der Welt',
  group: 'Welt',
  scope: 'welt',
  icon: 'Map',
  match: [
    m(1, 'In welcher Stadt steht das Wahrzeichen?', [
      ['Big Ben', 'London'],
      ['Brandenburger Tor', 'Berlin'],
      ['Akropolis', 'Athen'],
      ['Kreml', 'Moskau'],
    ], 'Madrid'),
    m(2, 'In welcher Stadt steht das Wahrzeichen?', [
      ['Freiheitsstatue', 'New York'],
      ['Golden Gate Bridge', 'San Francisco'],
      ['Sydney Opera House', 'Sydney'],
      ['Christusstatue', 'Rio de Janeiro'],
    ], 'Los Angeles'),
    m(3, 'In welcher Stadt steht das Wahrzeichen?', [
      ['Petronas Towers', 'Kuala Lumpur'],
      ['Verbotene Stadt', 'Peking'],
      ['Marina Bay Sands', 'Singapur'],
      ['Tokyo Tower', 'Tokio'],
    ], 'Bangkok'),
    m(4, 'In welchem Land liegt die Stätte?', [
      ['Machu Picchu', 'Peru'],
      ['Petra', 'Jordanien'],
      ['Angkor Wat', 'Kambodscha'],
      ['Chichén Itzá', 'Mexiko'],
    ], 'Ägypten'),
    m(5, 'In welchem Land steht das Bauwerk?', [
      ['Neuschwanstein', 'Deutschland'],
      ['Alhambra', 'Spanien'],
      ['Schiefer Turm von Pisa', 'Italien'],
      ['Basilius-Kathedrale', 'Russland'],
    ], 'Portugal'),
    m(6, 'Wo stand dieses antike Weltwunder?', [
      ['Leuchtturm von Pharos', 'Alexandria'],
      ['Koloss von Rhodos', 'Rhodos'],
      ['Zeus-Statue', 'Olympia'],
      ['Mausoleum', 'Halikarnassos'],
    ], 'Korinth'),
    m(7, 'Wo stand beziehungsweise steht dieses antike Weltwunder?', [
      ['Hängende Gärten', 'Babylon'],
      ['Artemistempel', 'Ephesos'],
      ['Cheops-Pyramide', 'Gizeh'],
      ['Zeus-Statue', 'Olympia'],
    ], 'Persepolis'),
    m(8, 'In welchem Land liegt das neue Weltwunder?', [
      ['Chinesische Mauer', 'China'],
      ['Christusstatue', 'Brasilien'],
      ['Petra', 'Jordanien'],
      ['Chichén Itzá', 'Mexiko'],
    ], 'Indien'),
    m(9, 'Wer hat das Bauwerk entworfen?', [
      ['Sydney Opera House', 'Jørn Utzon'],
      ['Guggenheim-Museum Bilbao', 'Frank Gehry'],
      ['Louvre-Pyramide', 'I. M. Pei'],
      ['Reichstagskuppel Berlin', 'Norman Foster'],
    ], 'Zaha Hadid'),
    m(10, 'Wer hat das Bauwerk entworfen?', [
      ['Kathedrale von Brasília', 'Oscar Niemeyer'],
      ['Elbphilharmonie Hamburg', 'Herzog & de Meuron'],
      ['Casa Batlló Barcelona', 'Antoni Gaudí'],
      ['Neue Nationalgalerie Berlin', 'Ludwig Mies van der Rohe'],
    ], 'Le Corbusier'),
    m(11, 'Welches Volk hat die Stätte erbaut?', [
      ['Petra', 'Nabatäer'],
      ['Persepolis', 'Perser'],
      ['Tikal', 'Maya'],
      ['Templo Mayor', 'Azteken'],
    ], 'Inka'),
    m(12, 'Welches Wahrzeichen gehört zur Stadt?', [
      ['Istanbul', 'Hagia Sophia'],
      ['Rio de Janeiro', 'Zuckerhut'],
      ['Kapstadt', 'Tafelberg'],
      ['Paris', 'Notre-Dame'],
    ], 'Stonehenge'),
    m(13, 'An welchem Fluss liegt das Bauwerk?', [
      ['Tower Bridge', 'Themse'],
      ['Karlsbrücke', 'Moldau'],
      ['Ponte Vecchio', 'Arno'],
      ['Kettenbrücke Budapest', 'Donau'],
    ], 'Rhein'),
    m(14, 'In welcher Stadt steht das Wahrzeichen?', [
      ['CN Tower', 'Toronto'],
      ['Gateway Arch', 'St. Louis'],
      ['Space Needle', 'Seattle'],
      ['Blaue Moschee', 'Istanbul'],
    ], 'Chicago'),
    m(15, 'In welcher Stadt steht das Wahrzeichen?', [
      ['Atomium', 'Brüssel'],
      ['Kleine Meerjungfrau', 'Kopenhagen'],
      ['Stephansdom', 'Wien'],
      ['Rialtobrücke', 'Venedig'],
    ], 'Amsterdam'),
    m(16, 'In welchem Land liegt das Wahrzeichen?', [
      ['Stonehenge', 'Grossbritannien'],
      ['Hagia Sophia', 'Türkei'],
      ['Mont-Saint-Michel', 'Frankreich'],
      ['Meteora-Klöster', 'Griechenland'],
    ], 'Zypern'),
    m(17, 'In welchem Land liegt das Naturwahrzeichen?', [
      ['Uluru', 'Australien'],
      ['Fuji', 'Japan'],
      ['Halong-Bucht', 'Vietnam'],
      ['Sigiriya-Felsen', 'Sri Lanka'],
    ], 'Thailand'),
    m(18, 'In welchem Land liegt das Naturwahrzeichen?', [
      ['Tafelberg', 'Südafrika'],
      ['Kilimandscharo', 'Tansania'],
      ['Grand Canyon', 'USA'],
      ['Salar de Uyuni', 'Bolivien'],
    ], 'Kenia'),
    m(19, 'In welcher Stadt liegt der berühmte Platz?', [
      ['Roter Platz', 'Moskau'],
      ['Times Square', 'New York'],
      ['Tian’anmen-Platz', 'Peking'],
      ['Markusplatz', 'Venedig'],
    ], 'Paris'),
    m(20, 'In welcher Stadt steht der Tempel?', [
      ['Goldener Tempel', 'Amritsar'],
      ['Wat Arun', 'Bangkok'],
      ['Shwedagon-Pagode', 'Yangon'],
      ['Lotus-Tempel', 'Neu-Delhi'],
    ], 'Hanoi'),
    m(21, 'In welcher Stadt steht das Wahrzeichen?', [
      ['Hollywood-Schild', 'Los Angeles'],
      ['Riesenrad im Prater', 'Wien'],
      ['Alcatraz', 'San Francisco'],
      ['Cloud Gate', 'Chicago'],
    ], 'Boston'),
    m(22, 'In welcher Stadt steht das Bauwerk?', [
      ['Hassan-II.-Moschee', 'Casablanca'],
      ['Klagemauer', 'Jerusalem'],
      ['Kaaba', 'Mekka'],
      ['Burj Al Arab', 'Dubai'],
    ], 'Kairo'),
    m(23, 'Was für ein Bauwerk ist das?', [
      ['Versailles', 'Schloss'],
      ['Petersdom', 'Kirche'],
      ['Kreml', 'Festungsanlage'],
      ['Kolosseum', 'Amphitheater'],
    ], 'Moschee'),
    m(24, 'Was für ein Bauwerk ist das?', [
      ['Stonehenge', 'Steinkreis'],
      ['Golden Gate Bridge', 'Hängebrücke'],
      ['Angkor Wat', 'Tempelanlage'],
      ['Empire State Building', 'Wolkenkratzer'],
    ], 'Staudamm'),
  ],
  order: [
    o(1, 'Ordne die Bauwerke nach ihrer Höhe.', 'niedriger', 'höher', 'm', [
      ['Kolosseum', 48],
      ['Freiheitsstatue (mit Sockel)', 93],
      ['Cheops-Pyramide', 139],
      ['Eiffelturm', 330],
      ['Burj Khalifa', 828],
    ]),
    o(2, 'Ordne die Bauwerke nach ihrer Fertigstellung.', 'früher', 'später', '', [
      ['Brandenburger Tor', 1791],
      ['Freiheitsstatue', 1886],
      ['Empire State Building', 1931],
      ['Sydney Opera House', 1973],
      ['Burj Khalifa', 2009],
    ]),
    o(3, 'Ordne die Türme nach ihrer Höhe.', 'niedriger', 'höher', 'm', [
      ['Elizabeth Tower (Big Ben)', 96],
      ['Berliner Fernsehturm', 368],
      ['Taipei 101', 508],
      ['Tokyo Skytree', 634],
      ['Burj Khalifa', 828],
    ]),
    o(4, 'Ordne die Bauwerke nach ihrer Eröffnung.', 'früher', 'später', '', [
      ['Suezkanal', 1869],
      ['Eiffelturm', 1889],
      ['Panamakanal', 1914],
      ['Sydney Harbour Bridge', 1932],
      ['Golden Gate Bridge', 1937],
    ]),
    o(5, 'Ordne die Berge nach ihrer Höhe.', 'niedriger', 'höher', 'm ü. M.', [
      ['Uluru', 863],
      ['Tafelberg', 1086],
      ['Fuji', 3776],
      ['Kilimandscharo', 5895],
      ['Mount Everest', 8849],
    ]),
    o(6, 'Ordne die Kirchen nach ihrer Fertigstellung.', 'früher', 'später', '', [
      ['Hagia Sophia', 537],
      ['Basilius-Kathedrale', 1561],
      ['Petersdom', 1626],
      ['Kölner Dom', 1880],
      ['Kathedrale von Brasília', 1970],
    ]),
  ],
  place: [],
}

export default category
