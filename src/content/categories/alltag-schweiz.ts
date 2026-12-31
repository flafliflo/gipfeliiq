import type { Category, MatchQuestion, OrderQuestion } from '../types'

type P = [string, string]

const match = (n: number, prompt: string, pairs: P[], decoy: string): MatchQuestion => ({
  id: `alltag-schweiz-m${n}`,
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
  id: `alltag-schweiz-o${n}`,
  prompt,
  lowLabel,
  highLabel,
  unit,
  items: items.map(([label, value]) => ({ label, value })),
})

const category: Category = {
  id: 'alltag-schweiz',
  name: 'Schweizer Alltag',
  group: 'Schweiz',
  scope: 'schweiz',
  icon: 'Flag',
  match: [
    match(1, 'Welche Nummer gehört zu welchem Notruf?', [
      ['117', 'Polizei'],
      ['118', 'Feuerwehr'],
      ['144', 'Sanität'],
      ['1414', 'Rega'],
    ], 'Pannenhilfe'),
    match(2, 'Wofür steht die Nummer?', [
      ['112', 'Europäischer Notruf'],
      ['145', 'Vergiftungen'],
      ['143', 'Dargebotene Hand'],
      ['1414', 'Rega'],
    ], 'Zugauskunft'),
    match(3, 'Welche Nummer wählst du für wen?', [
      ['Feuerwehr', '118'],
      ['Sanität', '144'],
      ['Polizei', '117'],
      ['Rega', '1414'],
    ], '911'),
    match(4, 'Zu welcher Stadt gehört die Postleitzahl?', [
      ['8001', 'Zürich'],
      ['3000', 'Bern'],
      ['1200', 'Genf'],
      ['4000', 'Basel'],
    ], 'Lausanne'),
    match(5, 'Welche Postleitzahl gehört zu welcher Stadt?', [
      ['6000', 'Luzern'],
      ['9000', 'St. Gallen'],
      ['7000', 'Chur'],
      ['1000', 'Lausanne'],
    ], 'Winterthur'),
    match(6, 'Welcher Ort hat welche Postleitzahl?', [
      ['6900', 'Lugano'],
      ['2000', 'Neuenburg'],
      ['1950', 'Sitten'],
      ['6300', 'Zug'],
    ], 'Locarno'),
    match(7, 'Zu welcher Stadt passt die Postleitzahl?', [
      ['8400', 'Winterthur'],
      ['5000', 'Aarau'],
      ['4500', 'Solothurn'],
      ['8200', 'Schaffhausen'],
    ], 'Baden'),
    match(8, 'Welche Ferienorte gehören zu welcher Postleitzahl?', [
      ['3920', 'Zermatt'],
      ['7500', 'St. Moritz'],
      ['3800', 'Interlaken'],
      ['7270', 'Davos'],
    ], 'Grindelwald'),
    match(9, 'Welche Persönlichkeit war auf der 8. Banknotenserie abgebildet?', [
      ['10 Franken', 'Le Corbusier'],
      ['50 Franken', 'Sophie Taeuber-Arp'],
      ['100 Franken', 'Alberto Giacometti'],
      ['1000 Franken', 'Jacob Burckhardt'],
    ], 'Auguste Piccard'),
    match(10, 'Welches Datum gehört zu welchem Feiertag?', [
      ['1. Januar', 'Neujahr'],
      ['1. August', 'Bundesfeier'],
      ['25. Dezember', 'Weihnachten'],
      ['26. Dezember', 'Stephanstag'],
    ], 'Silvester'),
    match(11, 'In welcher Stadt findet der Brauch statt?', [
      ['Sechseläuten', 'Zürich'],
      ['Escalade', 'Genf'],
      ['Morgestraich', 'Basel'],
      ['Zibelemärit', 'Bern'],
    ], 'Luzern'),
    match(12, 'Welcher Anlass gehört zu welchem Ort?', [
      ['Fête des Vignerons', 'Vevey'],
      ['Silvesterchläuse', 'Urnäsch'],
      ['Landsgemeinde', 'Glarus'],
      ['Fritschi-Umzug', 'Luzern'],
    ], 'Schaffhausen'),
    match(13, 'Wofür steht die Abkürzung?', [
      ['AHV', 'Altersvorsorge'],
      ['SBB', 'Bahn'],
      ['SRF', 'Radio und Fernsehen'],
      ['ETH', 'Hochschule'],
    ], 'Gesundheitswesen'),
    match(14, 'Welche Institution verbirgt sich hinter der Abkürzung?', [
      ['SNB', 'Nationalbank'],
      ['SAC', 'Alpenclub'],
      ['TCS', 'Automobilclub'],
      ['SUVA', 'Unfallversicherung'],
    ], 'Fussballverband'),
    match(15, 'Welcher Sender gehört zu welcher Sprachregion?', [
      ['SRF', 'Deutschschweiz'],
      ['RTS', 'Westschweiz'],
      ['RSI', 'Südschweiz'],
      ['RTR', 'Rätoromanisch'],
    ], 'Liechtenstein'),
    match(16, 'Zu welcher Region gehört der Verkehrsbetrieb?', [
      ['RhB', 'Graubünden'],
      ['BLS', 'Bern'],
      ['ZVV', 'Zürich'],
      ['TPF', 'Freiburg'],
    ], 'Tessin'),
    match(17, 'Welcher Kanton gehört zum Autokennzeichen?', [
      ['ZH', 'Zürich'],
      ['BE', 'Bern'],
      ['GE', 'Genf'],
      ['TI', 'Tessin'],
    ], 'Basel-Landschaft'),
    match(18, 'Welches Kürzel steht für welchen Kanton?', [
      ['VD', 'Waadt'],
      ['VS', 'Wallis'],
      ['GR', 'Graubünden'],
      ['LU', 'Luzern'],
    ], 'Glarus'),
    match(19, 'Zu welchem Kanton gehört das Kennzeichen?', [
      ['AG', 'Aargau'],
      ['SG', 'St. Gallen'],
      ['TG', 'Thurgau'],
      ['SO', 'Solothurn'],
    ], 'Schaffhausen'),
    match(20, 'Welcher Kanton gehört zu welchem Kürzel?', [
      ['NE', 'Neuenburg'],
      ['FR', 'Freiburg'],
      ['JU', 'Jura'],
      ['SZ', 'Schwyz'],
    ], 'Uri'),
    match(21, 'Wer gründete welche Firma?', [
      ['Gottlieb Duttweiler', 'Migros'],
      ['Julius Maggi', 'Maggi'],
      ['Rudolf Lindt', 'Lindt'],
      ['Henri Nestlé', 'Nestlé'],
    ], 'Coop'),
    match(22, 'Welches Produkt gehört zu welcher Schweizer Marke?', [
      ['Ricola', 'Kräuterbonbons'],
      ['Toblerone', 'Schokolade'],
      ['Zweifel', 'Chips'],
      ['Rivella', 'Süssgetränk'],
    ], 'Zahnpasta'),
  ],
  order: [
    order(1, 'Ordne die Städte nach ihrer Postleitzahl.', 'kleiner', 'grösser', '', [
      ['Genf', 1200],
      ['Bern', 3000],
      ['Luzern', 6000],
      ['Zürich', 8001],
      ['St. Gallen', 9000],
    ]),
    order(2, 'Ordne die Notrufnummern von der kleinsten zur grössten.', 'kleiner', 'grösser', '', [
      ['Europäischer Notruf', 112],
      ['Polizei', 117],
      ['Feuerwehr', 118],
      ['Sanität', 144],
      ['Rega', 1414],
    ]),
    order(3, 'Ordne die Persönlichkeiten nach dem Wert ihrer Banknote (8. Serie).', 'weniger', 'mehr', 'Franken', [
      ['Le Corbusier', 10],
      ['Sophie Taeuber-Arp', 50],
      ['Alberto Giacometti', 100],
      ['Charles Ferdinand Ramuz', 200],
      ['Jacob Burckhardt', 1000],
    ]),
    order(4, 'Ordne die Feiertage nach dem Monat, in dem sie liegen.', 'früher im Jahr', 'später im Jahr', 'Monat', [
      ['Neujahr', 1],
      ['Tag der Arbeit', 5],
      ['Bundesfeier', 8],
      ['Allerheiligen', 11],
      ['Weihnachten', 12],
    ]),
    order(5, 'Ordne die Orte nach ihrer Postleitzahl.', 'kleiner', 'grösser', '', [
      ['Lausanne', 1000],
      ['Bern', 3000],
      ['Aarau', 5000],
      ['Chur', 7000],
      ['St. Gallen', 9000],
    ]),
    order(6, 'Ordne die Institutionen nach ihrer Gründung.', 'früher', 'später', '', [
      ['ETH Zürich', 1855],
      ['SBB', 1902],
      ['Migros', 1925],
      ['AHV', 1948],
      ['Rega', 1952],
    ]),
    order(7, 'Ordne die Schweizer Erfindungen und Produkte nach dem Jahr.', 'früher', 'später', '', [
      ['Soldatenmesser', 1891],
      ['Ovomaltine', 1904],
      ['Toblerone', 1908],
      ['Rivella', 1952],
      ['Swatch', 1983],
    ]),
    order(8, 'Ordne die Ereignisse der Schweizer Geschichte nach dem Jahr.', 'früher', 'später', '', [
      ['Bundesstaat gegründet', 1848],
      ['Rotes Kreuz gegründet', 1863],
      ['Frauenstimmrecht auf Bundesebene', 1971],
      ['Eröffnung Gotthard-Strassentunnel', 1980],
      ['Beitritt zur UNO', 2002],
    ]),
  ],
  place: [],
}

export default category
