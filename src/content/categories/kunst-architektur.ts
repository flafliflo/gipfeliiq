import type { Category, MatchQuestion, OrderQuestion } from '../types'

const m = (n: number, prompt: string, pairs: [string, string][], decoy: string): MatchQuestion => ({
  id: `kunst-architektur-m${n}`,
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
  id: `kunst-architektur-o${n}`,
  prompt,
  lowLabel,
  highLabel,
  unit,
  items: items.map(([label, value]) => ({ label, value })),
})

const category: Category = {
  id: 'kunst-architektur',
  name: 'Kunst & Architektur Welt',
  group: 'Kultur',
  scope: 'welt',
  icon: 'Palette',
  match: [
    m(1, 'Wer hat das Werk geschaffen?', [
      ['Mona Lisa', 'Leonardo da Vinci'],
      ['Guernica', 'Pablo Picasso'],
      ['Sternennacht', 'Vincent van Gogh'],
      ['Der Schrei', 'Edvard Munch'],
    ], 'Claude Monet'),
    m(2, 'Von wem stammt das Werk?', [
      ['Der Kuss', 'Gustav Klimt'],
      ['Geburt der Venus', 'Sandro Botticelli'],
      ['Die Nachtwache', 'Rembrandt'],
      ['Die Beständigkeit der Erinnerung', 'Salvador Dalí'],
    ], 'Jan Vermeer'),
    m(3, 'Wer hat das Werk geschaffen?', [
      ['Mädchen mit dem Perlenohrring', 'Jan Vermeer'],
      ['Las Meninas', 'Diego Velázquez'],
      ['David (Statue)', 'Michelangelo'],
      ['Der Denker', 'Auguste Rodin'],
    ], 'Raffael'),
    m(4, 'Von wem stammt das Werk?', [
      ['Seerosen', 'Claude Monet'],
      ['Campbell’s Suppendosen', 'Andy Warhol'],
      ['Fountain', 'Marcel Duchamp'],
      ['Die Freiheit führt das Volk', 'Eugène Delacroix'],
    ], 'Gustave Courbet'),
    m(5, 'Wer hat das Werk geschaffen?', [
      ['Die Schule von Athen', 'Raffael'],
      ['Das Floss der Medusa', 'Théodore Géricault'],
      ['Wanderer über dem Nebelmeer', 'Caspar David Friedrich'],
      ['Der Garten der Lüste', 'Hieronymus Bosch'],
    ], 'Francisco de Goya'),
    m(6, 'In welcher Stadt steht das Bauwerk?', [
      ['Eiffelturm', 'Paris'],
      ['Kolosseum', 'Rom'],
      ['Sagrada Família', 'Barcelona'],
      ['Brandenburger Tor', 'Berlin'],
    ], 'Madrid'),
    m(7, 'In welcher Stadt steht das Bauwerk?', [
      ['Parthenon', 'Athen'],
      ['Taj Mahal', 'Agra'],
      ['Hagia Sophia', 'Istanbul'],
      ['Sydney Opera House', 'Sydney'],
    ], 'Delhi'),
    m(8, 'In welcher Stadt steht das Bauwerk?', [
      ['Burj Khalifa', 'Dubai'],
      ['Chrysler Building', 'New York'],
      ['Big Ben', 'London'],
      ['Schiefer Turm', 'Pisa'],
    ], 'Chicago'),
    m(9, 'In welcher Stadt steht das Bauwerk?', [
      ['Guggenheim Museum', 'Bilbao'],
      ['Alhambra', 'Granada'],
      ['Elbphilharmonie', 'Hamburg'],
      ['Kreml', 'Moskau'],
    ], 'Sevilla'),
    m(10, 'Welches Bauwerk gehört zu welchem Architekten?', [
      ['Antoni Gaudí', 'Sagrada Família'],
      ['Frank Gehry', 'Guggenheim Bilbao'],
      ['Gustave Eiffel', 'Eiffelturm'],
      ['Jørn Utzon', 'Sydney Opera House'],
    ], 'Fallingwater'),
    m(11, 'Welches Gebäude hat welche Person entworfen?', [
      ['Frank Lloyd Wright', 'Fallingwater'],
      ['Walter Gropius', 'Bauhaus Dessau'],
      ['I. M. Pei', 'Louvre-Pyramide'],
      ['Le Corbusier', 'Villa Savoye'],
    ], 'Alhambra'),
    m(12, 'In welche Zeit gehört der Stil?', [
      ['Romanik', '11. bis 13. Jahrhundert'],
      ['Gotik', '12. bis 15. Jahrhundert'],
      ['Renaissance', '15. bis 16. Jahrhundert'],
      ['Barock', '17. bis 18. Jahrhundert'],
    ], '19. Jahrhundert'),
    m(13, 'Welches Merkmal gehört zu welchem Stil?', [
      ['Gotik', 'Spitzbögen'],
      ['Romanik', 'Rundbögen'],
      ['Bauhaus', 'Form folgt Funktion'],
      ['Jugendstil', 'Florale Ornamente'],
    ], 'Fachwerkbau'),
    m(14, 'Zu welcher Kunstrichtung gehört die Künstlerin oder der Künstler?', [
      ['Claude Monet', 'Impressionismus'],
      ['Pablo Picasso', 'Kubismus'],
      ['Salvador Dalí', 'Surrealismus'],
      ['Andy Warhol', 'Pop-Art'],
    ], 'Expressionismus'),
    m(15, 'Welcher Kunstrichtung wird die Person zugeordnet?', [
      ['Wassily Kandinsky', 'Abstrakte Kunst'],
      ['Piet Mondrian', 'De Stijl'],
      ['Jackson Pollock', 'Action Painting'],
      ['Gustav Klimt', 'Jugendstil'],
    ], 'Barock'),
    m(16, 'Aus welchem Land stammt der Künstler?', [
      ['Rembrandt', 'Niederlande'],
      ['Francisco de Goya', 'Spanien'],
      ['Edvard Munch', 'Norwegen'],
      ['Albrecht Dürer', 'Deutschland'],
    ], 'Belgien'),
    m(17, 'In welchem Land steht das Bauwerk?', [
      ['Kolosseum', 'Italien'],
      ['Alhambra', 'Spanien'],
      ['Parthenon', 'Griechenland'],
      ['Taj Mahal', 'Indien'],
    ], 'Türkei'),
    m(18, 'Welchem Stil wird das Bauwerk zugeordnet?', [
      ['Notre-Dame de Paris', 'Gotik'],
      ['Schloss Versailles', 'Barock'],
      ['Kolosseum', 'Römische Antike'],
      ['Dom zu Speyer', 'Romanik'],
    ], 'Jugendstil'),
    m(20, 'In welcher Stadt steht das Museum?', [
      ['Louvre', 'Paris'],
      ['Prado', 'Madrid'],
      ['Uffizien', 'Florenz'],
      ['Rijksmuseum', 'Amsterdam'],
    ], 'Brüssel'),
    m(22, 'In welchem Museum hängt das Werk?', [
      ['Mona Lisa', 'Louvre'],
      ['Die Nachtwache', 'Rijksmuseum'],
      ['Las Meninas', 'Prado'],
      ['Geburt der Venus', 'Uffizien'],
    ], 'MoMA'),
    m(23, 'In welchem Jahrzehnt wurde die Kunstrichtung bekannt?', [
      ['Impressionismus', '1870er'],
      ['Dada', '1910er'],
      ['Surrealismus', '1920er'],
      ['Pop-Art', '1960er'],
    ], '1990er'),
    m(24, 'Welche Kultur erbaute das Bauwerk?', [
      ['Pyramiden von Gizeh', 'Alte Ägypter'],
      ['Machu Picchu', 'Inka'],
      ['Chichén Itzá', 'Maya'],
      ['Angkor Wat', 'Khmer'],
    ], 'Azteken'),
  ],
  order: [
    o(1, 'Ordne die Bauwerke nach dem Jahr des genannten Ereignisses.', 'früher', 'später', '', [
      ['Kolosseum (Eröffnung)', 80],
      ['Hagia Sophia (Einweihung)', 537],
      ['Notre-Dame (Baubeginn)', 1163],
      ['Eiffelturm (Eröffnung)', 1889],
      ['Empire State Building (Eröffnung)', 1931],
    ]),
    o(2, 'Ordne die Gemälde nach ihrer Entstehung.', 'früher', 'später', '', [
      ['Geburt der Venus', 1485],
      ['Mona Lisa', 1503],
      ['Die Nachtwache', 1642],
      ['Sternennacht', 1889],
      ['Guernica', 1937],
    ]),
    o(3, 'Ordne die Künstler nach ihrem Geburtsjahr.', 'früher geboren', 'später geboren', '', [
      ['Leonardo da Vinci', 1452],
      ['Michelangelo', 1475],
      ['Rembrandt', 1606],
      ['Claude Monet', 1840],
      ['Pablo Picasso', 1881],
    ]),
    o(4, 'Ordne die Maler nach ihrem Geburtsjahr.', 'früher geboren', 'später geboren', '', [
      ['Jan Vermeer', 1632],
      ['Francisco de Goya', 1746],
      ['Vincent van Gogh', 1853],
      ['Edvard Munch', 1863],
      ['Salvador Dalí', 1904],
    ]),
    o(5, 'Ordne die Bauwerke nach ihrer Höhe.', 'niedriger', 'höher', 'm', [
      ['Schiefer Turm von Pisa', 56],
      ['Big Ben', 96],
      ['Kölner Dom', 157],
      ['Eiffelturm', 330],
      ['Burj Khalifa', 828],
    ]),
    o(6, 'Ordne die Museen nach ihrer Eröffnung.', 'früher', 'später', '', [
      ['Louvre', 1793],
      ['Prado', 1819],
      ['MoMA', 1929],
      ['Centre Pompidou', 1977],
      ['Tate Modern', 2000],
    ]),
    o(7, 'Ordne die modernen Bauwerke nach ihrer Fertigstellung.', 'früher', 'später', '', [
      ['Bauhaus-Gebäude Dessau', 1926],
      ['Villa Savoye', 1931],
      ['Sydney Opera House', 1973],
      ['Guggenheim Bilbao', 1997],
      ['Elbphilharmonie', 2017],
    ]),
    o(8, 'Ordne die Künstler nach ihrem Todesjahr.', 'früher gestorben', 'später gestorben', '', [
      ['Leonardo da Vinci', 1519],
      ['Michelangelo', 1564],
      ['Vincent van Gogh', 1890],
      ['Claude Monet', 1926],
      ['Pablo Picasso', 1973],
    ]),
  ],
  place: [],
}

export default category
