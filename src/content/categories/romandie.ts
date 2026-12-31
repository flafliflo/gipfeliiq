import type { Category, MatchQuestion, OrderQuestion } from '../types'

type P = [string, string]
const m = (n: number, prompt: string, pairs: P[], decoy: string): MatchQuestion => ({
  id: `romandie-m${n}`,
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
  id: `romandie-o${n}`,
  prompt,
  lowLabel,
  highLabel,
  unit,
  items: items.map(([label, value]) => ({ label, value })),
})

const FR = 'Was heisst das auf Deutsch?'
const KT = 'In welchem Kanton liegt die Stadt?'

const category: Category = {
  id: 'romandie',
  name: 'Französisch & Romandie',
  group: 'Sprache',
  scope: 'schweiz',
  icon: 'Wine',
  match: [
    m(1, FR, [['bonjour', 'Guten Tag'], ['merci', 'Danke'], ['s’il vous plaît', 'bitte'], ['au revoir', 'Auf Wiedersehen']], 'Entschuldigung'),
    m(2, FR, [['excusez-moi', 'Entschuldigung'], ['bonne nuit', 'Gute Nacht'], ['bienvenue', 'Willkommen'], ['à bientôt', 'Bis bald']], 'Prost'),
    m(3, FR, [['santé', 'Prost'], ['bon appétit', 'Guten Appetit'], ['bonne chance', 'Viel Glück'], ['félicitations', 'Glückwunsch']], 'Gute Reise'),
    m(4, 'Welche Zahl ist gemeint? (Schweizer Französisch)', [['septante', '70'], ['huitante', '80'], ['nonante', '90'], ['soixante', '60']], '50'),
    m(5, 'Welche Zahl ist gemeint? (Frankreich)', [['soixante-dix', '70'], ['quatre-vingts', '80'], ['quatre-vingt-dix', '90'], ['cent', '100']], '60'),
    m(6, KT, [['Montreux', 'Waadt'], ['Martigny', 'Wallis'], ['La Chaux-de-Fonds', 'Neuenburg'], ['Delémont', 'Jura']], 'Genf'),
    m(7, KT, [['Bulle', 'Freiburg'], ['Carouge', 'Genf'], ['Porrentruy', 'Jura'], ['Sierre', 'Wallis']], 'Waadt'),
    m(8, KT, [['Vevey', 'Waadt'], ['Monthey', 'Wallis'], ['Le Locle', 'Neuenburg'], ['Estavayer-le-Lac', 'Freiburg']], 'Genf'),
    m(9, 'Welcher Hauptort gehört zu welchem Kanton?', [['Waadt', 'Lausanne'], ['Wallis', 'Sitten'], ['Jura', 'Delémont'], ['Neuenburg', 'Neuchâtel']], 'Montreux'),
    m(10, 'Aus welchem Kanton stammt die Spezialität?', [['Papet vaudois', 'Waadt'], ['Cardon genevois', 'Genf'], ['Damassine', 'Jura'], ['Absinth', 'Neuenburg']], 'Wallis'),
    m(11, 'Aus welchem Kanton stammt die Spezialität?', [['Raclette', 'Wallis'], ['Gruyère', 'Freiburg'], ['Longeole', 'Genf'], ['Saucisson vaudois', 'Waadt']], 'Neuenburg'),
    m(12, FR, [['montagne', 'Berg'], ['lac', 'See'], ['rivière', 'Fluss'], ['vallée', 'Tal']], 'Wald'),
    m(13, FR, [['pain', 'Brot'], ['beurre', 'Butter'], ['lait', 'Milch'], ['œuf', 'Ei']], 'Käse'),
    m(14, FR, [['chat', 'Katze'], ['chien', 'Hund'], ['cheval', 'Pferd'], ['vache', 'Kuh']], 'Schaf'),
    m(15, FR, [['lundi', 'Montag'], ['mardi', 'Dienstag'], ['jeudi', 'Donnerstag'], ['dimanche', 'Sonntag']], 'Freitag'),
    m(16, FR, [['rouge', 'rot'], ['bleu', 'blau'], ['vert', 'grün'], ['jaune', 'gelb']], 'weiss'),
    m(17, FR, [['mère', 'Mutter'], ['père', 'Vater'], ['frère', 'Bruder'], ['sœur', 'Schwester']], 'Onkel'),
    m(18, FR, [['tête', 'Kopf'], ['main', 'Hand'], ['pied', 'Fuss'], ['œil', 'Auge']], 'Ohr'),
    m(19, 'Wie heisst der Kanton auf Französisch?', [['Wallis', 'Valais'], ['Waadt', 'Vaud'], ['Graubünden', 'Grisons'], ['Aargau', 'Argovie']], 'Tessin'),
    m(20, 'Wie heisst die Stadt auf Französisch?', [['Luzern', 'Lucerne'], ['Solothurn', 'Soleure'], ['Basel', 'Bâle'], ['Chur', 'Coire']], 'Berne'),
    m(21, 'Wie heisst das Gewässer oder der Berg auf Deutsch?', [['Léman', 'Genfersee'], ['Lac de Neuchâtel', 'Neuenburgersee'], ['Lac de Morat', 'Murtensee'], ['Cervin', 'Matterhorn']], 'Zürichsee'),
    m(22, 'Wofür ist die Person bekannt?', [['Henri Dunant', 'Gründer des Roten Kreuzes'], ['Jean Piaget', 'Entwicklungspsychologe'], ['Le Corbusier', 'Architekt'], ['Jean Calvin', 'Reformator in Genf']], 'Uhrmacher'),
    m(23, 'Wofür ist die Stadt bekannt?', [['Lausanne', 'Bundesgericht'], ['Genf', 'UNO-Europasitz'], ['Vevey', 'Nestlé-Hauptsitz'], ['La Chaux-de-Fonds', 'Uhrenstadt']], 'Bundeshaus'),
  ],
  order: [
    o(1, 'Ordne die Kantone nach ihrem Beitritt zur Eidgenossenschaft.', 'früher', 'später', '', [
      ['Bern', 1353],
      ['Freiburg', 1481],
      ['Waadt', 1803],
      ['Wallis', 1815],
      ['Jura', 1979],
    ]),
    o(2, 'Ordne die Städte nach ihrer Einwohnerzahl (Ende 2025, gerundet).', 'weniger', 'mehr', 'Einwohner', [
      ['Porrentruy', 6600],
      ['Delémont', 13000],
      ['Freiburg', 40000],
      ['Lausanne', 146000],
      ['Genf', 211000],
    ]),
    o(3, 'Ordne die Ereignisse nach dem Jahr.', 'früher', 'später', '', [
      ['Gründung des Roten Kreuzes in Genf', 1863],
      ['IOC zieht nach Lausanne', 1915],
      ['Völkerbund nimmt seine Arbeit auf', 1920],
      ['erstes Montreux Jazz Festival', 1967],
      ['erstes Paléo Festival', 1976],
    ]),
    o(4, 'Ordne die Seen nach ihrer Fläche.', 'kleiner', 'grösser', 'km²', [
      ['Lac de Joux', 9],
      ['Murtensee', 23],
      ['Bielersee', 39],
      ['Neuenburgersee', 218],
      ['Genfersee', 580],
    ]),
    o(5, 'Ordne die französischen Zahlwörter nach ihrem Wert.', 'kleiner', 'grösser', '', [
      ['quarante', 40],
      ['cinquante', 50],
      ['septante', 70],
      ['huitante', 80],
      ['nonante', 90],
    ]),
    o(6, 'Ordne die Persönlichkeiten und Ereignisse nach dem Jahr.', 'früher', 'später', '', [
      ['Reformation in Genf', 1536],
      ['Escalade in Genf', 1602],
      ['Rousseau geboren', 1712],
      ['Henri Dunant geboren', 1828],
      ['Le Corbusier geboren', 1887],
    ]),
    o(7, 'Ordne die Kantone nach ihrer Einwohnerzahl (Ende 2025, gerundet).', 'weniger', 'mehr', 'Einwohner', [
      ['Jura', 75000],
      ['Neuenburg', 180000],
      ['Wallis', 376000],
      ['Genf', 537000],
      ['Waadt', 864000],
    ]),
  ],
  place: [],
}

export default category
