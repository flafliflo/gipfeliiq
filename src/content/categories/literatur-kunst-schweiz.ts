import type { Category, MatchQuestion, OrderQuestion } from '../types'

const m = (n: number, prompt: string, pairs: [string, string][], decoy: string): MatchQuestion => ({
  id: `literatur-kunst-schweiz-m${n}`,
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
  id: `literatur-kunst-schweiz-o${n}`,
  prompt,
  lowLabel,
  highLabel,
  unit,
  items: items.map(([label, value]) => ({ label, value })),
})

const category: Category = {
  id: 'literatur-kunst-schweiz',
  name: 'Schweizer Literatur & Kunst',
  group: 'Kultur',
  scope: 'schweiz',
  icon: 'BookOpen',
  match: [
    m(1, 'Welches Werk stammt von welcher Autorin oder welchem Autor?', [
      ['Friedrich Dürrenmatt', 'Die Physiker'],
      ['Max Frisch', 'Homo faber'],
      ['Johanna Spyri', 'Heidi'],
      ['Jeremias Gotthelf', 'Die schwarze Spinne'],
    ], 'Der grüne Heinrich'),
    m(2, 'Wer hat dieses Werk geschrieben?', [
      ['Gottfried Keller', 'Der grüne Heinrich'],
      ['C. F. Meyer', 'Jürg Jenatsch'],
      ['C. F. Ramuz', 'Derborence'],
      ['Friedrich Glauser', 'Wachtmeister Studer'],
    ], 'Homo faber'),
    m(3, 'Welches Werk gehört zu welchem Autor?', [
      ['Max Frisch', 'Andorra'],
      ['Friedrich Dürrenmatt', 'Der Besuch der alten Dame'],
      ['Robert Walser', 'Jakob von Gunten'],
      ['Martin Suter', 'Small World'],
    ], 'Die schwarze Spinne'),
    m(4, 'Welches Buch stammt von wem?', [
      ['Peter Stamm', 'Agnes'],
      ['Joël Dicker', 'Die Wahrheit über den Fall Harry Quebert'],
      ['Peter Bichsel', 'Kindergeschichten'],
      ['Alex Capus', 'Léon und Louise'],
    ], 'Small World'),
    m(5, 'Von wem stammt die Figur?', [
      ['Heidi', 'Johanna Spyri'],
      ['Walter Faber', 'Max Frisch'],
      ['Alfred Ill', 'Friedrich Dürrenmatt'],
      ['Wachtmeister Studer', 'Friedrich Glauser'],
    ], 'Jeremias Gotthelf'),
    m(6, 'Wo wurde die Autorin oder der Autor geboren?', [
      ['Friedrich Dürrenmatt', 'Konolfingen'],
      ['Johanna Spyri', 'Hirzel'],
      ['Jeremias Gotthelf', 'Murten'],
      ['Robert Walser', 'Biel'],
    ], 'Zürich'),
    m(7, 'Welches Werk stammt von welchem Künstler?', [
      ['Alberto Giacometti', 'Der schreitende Mann'],
      ['Paul Klee', 'Zwitschermaschine'],
      ['Meret Oppenheim', 'Frühstück im Pelz'],
      ['Jean Tinguely', 'Heureka'],
    ], 'Der Holzfäller'),
    m(8, 'Welches Werk gehört zu welcher Künstlerin oder welchem Künstler?', [
      ['Ferdinand Hodler', 'Der Holzfäller'],
      ['Alberto Giacometti', 'Der Hund'],
      ['Jean Tinguely', 'Fasnachtsbrunnen'],
      ['Le Corbusier', 'Kapelle von Ronchamp'],
    ], 'Angelus Novus'),
    m(9, 'Welchem Stil wird der Künstler zugeordnet?', [
      ['Jean Tinguely', 'Kinetische Kunst'],
      ['Ferdinand Hodler', 'Symbolismus'],
      ['Le Corbusier', 'Moderne Architektur'],
      ['Paul Klee', 'Bauhaus'],
    ], 'Barock'),
    m(10, 'In welcher Stadt steht das Museum, das dem Künstler gewidmet ist?', [
      ['Paul Klee', 'Bern'],
      ['Jean Tinguely', 'Basel'],
      ['Giovanni Segantini', 'St. Moritz'],
      ['Félix Vallotton', 'Lausanne'],
    ], 'Luzern'),
    m(11, 'Wo wurde der Künstler geboren?', [
      ['Paul Klee', 'Münchenbuchsee'],
      ['Jean Tinguely', 'Freiburg'],
      ['Le Corbusier', 'La Chaux-de-Fonds'],
      ['Ferdinand Hodler', 'Bern'],
    ], 'Zürich'),
    m(12, 'Wo lebte oder wirkte die Autorin oder der Autor?', [
      ['Jeremias Gotthelf', 'Lützelflüh'],
      ['Friedrich Dürrenmatt', 'Neuenburg'],
      ['Gottfried Keller', 'Zürich'],
      ['Hermann Hesse', 'Montagnola'],
    ], 'Davos'),
    m(13, 'Wer hat dieses Werk geschrieben?', [
      ['Biedermann und die Brandstifter', 'Max Frisch'],
      ['Der Richter und sein Henker', 'Friedrich Dürrenmatt'],
      ['Kleider machen Leute', 'Gottfried Keller'],
      ['Uli der Knecht', 'Jeremias Gotthelf'],
    ], 'Johanna Spyri'),
    m(14, 'Wer ist der Autor des Werks?', [
      ['Stiller', 'Max Frisch'],
      ['Romeo und Julia auf dem Dorfe', 'Gottfried Keller'],
      ['Wachtmeister Studer', 'Friedrich Glauser'],
      ['Derborence', 'C. F. Ramuz'],
    ], 'C. F. Meyer'),
    m(15, 'In welcher Stadt steht das Kunstwerk?', [
      ['Fasnachtsbrunnen', 'Basel'],
      ['Heureka', 'Zürich'],
      ['Oppenheim-Brunnen', 'Bern'],
      ['Brunswick-Denkmal', 'Genf'],
    ], 'Luzern'),
    m(16, 'Welches Bauwerk gehört zu welchem Architekten?', [
      ['Peter Zumthor', 'Therme Vals'],
      ['Herzog & de Meuron', 'Elbphilharmonie'],
      ['Mario Botta', 'Museum Tinguely'],
      ['Le Corbusier', 'Villa Savoye'],
    ], 'Fondation Beyeler'),
    m(17, 'Welcher Kunstrichtung gehört die Künstlerin oder der Künstler an?', [
      ['Max Bill', 'Konkrete Kunst'],
      ['Pipilotti Rist', 'Videokunst'],
      ['Sophie Taeuber-Arp', 'Dada'],
      ['Giovanni Segantini', 'Divisionismus'],
    ], 'Kubismus'),
    m(18, 'Welches Werk gehört zu welchem Autor?', [
      ['Max Frisch', 'Stiller'],
      ['Friedrich Dürrenmatt', 'Das Versprechen'],
      ['Jeremias Gotthelf', 'Uli der Knecht'],
      ['Gottfried Keller', 'Die Leute von Seldwyla'],
    ], 'Heidi'),
    m(19, 'Welchen Beruf übte die Autorin oder der Autor aus?', [
      ['Max Frisch', 'Architekt'],
      ['Jeremias Gotthelf', 'Pfarrer'],
      ['Gottfried Keller', 'Staatsschreiber'],
      ['Friedrich Dürrenmatt', 'Maler und Zeichner'],
    ], 'Arzt'),
    m(20, 'In welcher Stadt oder Gemeinde steht das Museum?', [
      ['Fondation Beyeler', 'Riehen'],
      ['Fondation Gianadda', 'Martigny'],
      ['Zentrum Paul Klee', 'Bern'],
      ['Sammlung Oskar Reinhart', 'Winterthur'],
    ], 'Lugano'),
    m(21, 'Welches Werk stammt von welcher Denkerin oder welchem Denker?', [
      ['Jean-Jacques Rousseau', 'Vom Gesellschaftsvertrag'],
      ['Jacob Burckhardt', 'Die Kultur der Renaissance in Italien'],
      ['Johann Heinrich Pestalozzi', 'Lienhard und Gertrud'],
      ['Albrecht von Haller', 'Die Alpen'],
    ], 'Faust'),
    m(22, 'In welcher Stadt wurde die Person geboren?', [
      ['Jean-Jacques Rousseau', 'Genf'],
      ['Jacob Burckhardt', 'Basel'],
      ['Johann Heinrich Pestalozzi', 'Zürich'],
      ['Paracelsus', 'Einsiedeln'],
    ], 'Bern'),
    m(23, 'Was hat die Person gestaltet?', [
      ['Max Miedinger', 'Helvetica'],
      ['Adrian Frutiger', 'Univers'],
      ['Hans Hilfiker', 'SBB-Bahnhofsuhr'],
      ['Le Corbusier', 'Modulor'],
    ], 'Comic Sans'),
    m(24, 'In welcher Kunstgattung ist die Person bekannt?', [
      ['Alberto Giacometti', 'Bildhauerei'],
      ['Paul Klee', 'Malerei'],
      ['Pipilotti Rist', 'Videokunst'],
      ['Peter Zumthor', 'Architektur'],
    ], 'Fotografie'),
  ],
  order: [
    o(1, 'Ordne die Persönlichkeiten nach ihrem Geburtsjahr.', 'früher geboren', 'später geboren', '', [
      ['Jeremias Gotthelf', 1797],
      ['Gottfried Keller', 1819],
      ['Ferdinand Hodler', 1853],
      ['Paul Klee', 1879],
      ['Alberto Giacometti', 1901],
    ]),
    o(2, 'Ordne die Künstler und Schriftsteller nach ihrem Geburtsjahr.', 'früher geboren', 'später geboren', '', [
      ['Ferdinand Hodler', 1853],
      ['Le Corbusier', 1887],
      ['Alberto Giacometti', 1901],
      ['Max Frisch', 1911],
      ['Jean Tinguely', 1925],
    ]),
    o(3, 'Ordne die Denker und Autoren nach ihrem Geburtsjahr.', 'früher geboren', 'später geboren', '', [
      ['Jean-Jacques Rousseau', 1712],
      ['Johann Heinrich Pestalozzi', 1746],
      ['Jeremias Gotthelf', 1797],
      ['Johanna Spyri', 1827],
      ['Friedrich Dürrenmatt', 1921],
    ]),
    o(4, 'Ordne die Werke nach ihrem Erscheinungsjahr.', 'früher', 'später', '', [
      ['Die schwarze Spinne', 1842],
      ['Die Leute von Seldwyla', 1856],
      ['Heidi', 1880],
      ['Homo faber', 1957],
      ['Die Physiker', 1962],
    ]),
    o(5, 'Ordne die Kunstwerke nach ihrer Entstehung.', 'früher', 'später', '', [
      ['Zwitschermaschine (Klee)', 1922],
      ['Villa Savoye (Le Corbusier)', 1931],
      ['Frühstück im Pelz (Oppenheim)', 1936],
      ['Schreitender Mann (Giacometti)', 1960],
      ['Heureka (Tinguely)', 1964],
    ]),
  ],
  place: [],
}

export default category
