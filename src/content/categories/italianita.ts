import type { Category, MatchQuestion, OrderQuestion } from '../types'

type P = [string, string]
const m = (n: number, prompt: string, pairs: P[], decoy: string): MatchQuestion => ({
  id: `italianita-m${n}`,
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
  id: `italianita-o${n}`,
  prompt,
  lowLabel,
  highLabel,
  unit,
  items: items.map(([label, value]) => ({ label, value })),
})

const IT = 'Was heisst das auf Deutsch?'
const RM = 'Was heisst das rätoromanische Wort auf Deutsch?'

const category: Category = {
  id: 'italianita',
  name: 'Tessin & Rätoromanisch',
  group: 'Sprache',
  scope: 'schweiz',
  icon: 'Mountain',
  match: [
    m(1, IT, [['buongiorno', 'Guten Tag'], ['grazie', 'Danke'], ['per favore', 'bitte'], ['arrivederci', 'Auf Wiedersehen']], 'Entschuldigung'),
    m(2, IT, [['scusi', 'Entschuldigung'], ['buonanotte', 'Gute Nacht'], ['benvenuto', 'Willkommen'], ['a presto', 'Bis bald']], 'Prost'),
    m(3, IT, [['uno', 'eins'], ['due', 'zwei'], ['tre', 'drei'], ['quattro', 'vier']], 'fünf'),
    m(4, IT, [['acqua', 'Wasser'], ['pane', 'Brot'], ['formaggio', 'Käse'], ['vino', 'Wein']], 'Milch'),
    m(5, IT, [['lago', 'See'], ['montagna', 'Berg'], ['fiume', 'Fluss'], ['valle', 'Tal']], 'Wald'),
    m(6, IT, [['lunedì', 'Montag'], ['martedì', 'Dienstag'], ['giovedì', 'Donnerstag'], ['domenica', 'Sonntag']], 'Freitag'),
    m(7, IT, [['rosso', 'rot'], ['verde', 'grün'], ['giallo', 'gelb'], ['nero', 'schwarz']], 'weiss'),
    m(8, IT, [['gatto', 'Katze'], ['cane', 'Hund'], ['cavallo', 'Pferd'], ['mucca', 'Kuh']], 'Schaf'),
    m(9, IT, [['madre', 'Mutter'], ['padre', 'Vater'], ['fratello', 'Bruder'], ['sorella', 'Schwester']], 'Grossmutter'),
    m(10, 'Zu welchem Tessiner Tal gehört der Ort?', [['Faido', 'Leventina'], ['Cevio', 'Maggiatal'], ['Sonogno', 'Verzascatal'], ['Olivone', 'Bleniotal']], 'Misox'),
    m(11, 'Was ist das für eine Tessiner Spezialität?', [['Zincarlin', 'Käse'], ['Nocino', 'Nusslikör'], ['Polenta', 'Maisbrei'], ['Merlot', 'Rotwein']], 'Bier'),
    m(12, 'Was ist das für eine Tessiner Spezialität?', [['Luganighe', 'Wurst'], ['Torta di pane', 'Brotkuchen'], ['Polenta', 'Maisbrei'], ['Risotto', 'Reisgericht']], 'Teigwaren'),
    m(13, RM, [['allegra', 'Hallo'], ['bun di', 'Guten Tag'], ['buna notg', 'Gute Nacht'], ['grazia fitg', 'Vielen Dank']], 'Auf Wiedersehen'),
    m(14, RM, [['buna saira', 'Guten Abend'], ['a revair', 'Auf Wiedersehen'], ['grazia', 'Danke'], ['allegra', 'Hallo']], 'Gute Nacht'),
    m(15, 'In welcher Region Graubündens wird dieses Idiom gesprochen?', [['Sursilvan', 'Surselva'], ['Vallader', 'Unterengadin'], ['Puter', 'Oberengadin'], ['Surmiran', 'Oberhalbstein']], 'Misox'),
    m(16, 'Wie heisst der Ort auf Rätoromanisch?', [['Chur', 'Cuira'], ['Davos', 'Tavau'], ['Disentis', 'Mustér'], ['Ilanz', 'Glion']], 'Scuol'),
    m(17, 'Wie heisst der Ort auf Rätoromanisch?', [['St. Moritz', 'San Murezzan'], ['Disentis', 'Mustér'], ['Ilanz', 'Glion'], ['Davos', 'Tavau']], 'Cuira'),
    m(18, RM, [['aua', 'Wasser'], ['paun', 'Brot'], ['chasa', 'Haus'], ['vin', 'Wein']], 'Milch'),
    m(19, 'Welche Sprache spricht man im Kanton?', [['Tessin', 'Italienisch'], ['Uri', 'Deutsch'], ['Genf', 'Französisch'], ['Graubünden', 'drei Amtssprachen']], 'Spanisch'),
    m(20, 'Wie heisst die Stadt auf Italienisch?', [['Zürich', 'Zurigo'], ['Bern', 'Berna'], ['Genf', 'Ginevra'], ['Basel', 'Basilea']], 'Lucerna'),
    m(21, 'Wie heisst die Stadt auf Italienisch?', [['Luzern', 'Lucerna'], ['Chur', 'Coira'], ['Brig', 'Briga'], ['Schaffhausen', 'Sciaffusa']], 'Zurigo'),
    m(22, 'Wie heisst der Kanton auf Italienisch?', [['Graubünden', 'Grigioni'], ['Wallis', 'Vallese'], ['Solothurn', 'Soletta'], ['Aargau', 'Argovia']], 'Turgovia'),
    m(23, 'Wie heisst das auf Deutsch?', [['Cervino', 'Matterhorn'], ['San Gottardo', 'Gotthard'], ['Lago Maggiore', 'Langensee'], ['Lago di Costanza', 'Bodensee']], 'Genfersee'),
    m(24, 'In welcher Region Graubündens liegt der Ort?', [['Scuol', 'Unterengadin'], ['Pontresina', 'Oberengadin'], ['Disentis', 'Surselva'], ['Poschiavo', 'Puschlav']], 'Misox'),
  ],
  order: [
    o(1, 'Ordne die Tessiner Orte nach ihrer Einwohnerzahl (Ende 2025, gerundet).', 'weniger', 'mehr', 'Einwohner', [
      ['Airolo', 1400],
      ['Chiasso', 8000],
      ['Locarno', 16000],
      ['Bellinzona', 46000],
      ['Lugano', 63000],
    ]),
    o(2, 'Ordne nach der Höhe über Meer.', 'tiefer', 'höher', 'm ü. M.', [
      ['Lago Maggiore', 193],
      ['Airolo', 1175],
      ['Lukmanierpass', 1917],
      ['Gotthardpass', 2107],
      ['Nufenenpass', 2478],
    ]),
    o(3, 'Ordne die Ereignisse nach dem Jahr.', 'früher', 'später', '', [
      ['Tessin wird Kanton', 1803],
      ['Eröffnung des Gotthard-Bahntunnels', 1882],
      ['erstes Filmfestival in Locarno', 1946],
      ['Eröffnung des Gotthard-Strassentunnels', 1980],
      ['Eröffnung des Gotthard-Basistunnels', 2016],
    ]),
    o(4, 'Ordne die Kantone nach ihrer Fläche.', 'kleiner', 'grösser', 'km²', [
      ['Glarus', 685],
      ['Uri', 1077],
      ['Tessin', 2812],
      ['Wallis', 5224],
      ['Graubünden', 7105],
    ]),
    o(5, 'Ordne die Tunnel nach ihrer Länge.', 'kürzer', 'länger', 'km', [
      ['Albulatunnel', 6],
      ['Gotthard-Strassentunnel', 17],
      ['Simplontunnel', 20],
      ['Lötschberg-Basistunnel', 35],
      ['Gotthard-Basistunnel', 57],
    ]),
    o(6, 'Ordne die Bündner Pässe nach ihrer Höhe.', 'tiefer', 'höher', 'm ü. M.', [
      ['Lukmanierpass', 1917],
      ['San Bernardino', 2066],
      ['Ofenpass', 2149],
      ['Julierpass', 2284],
      ['Flüelapass', 2383],
    ]),
  ],
  place: [],
}

export default category
