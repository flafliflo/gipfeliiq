import type { Category, MatchQuestion, OrderQuestion } from '../types'

type P = [string, string]

const match = (n: number, prompt: string, pairs: P[], decoy: string): MatchQuestion => ({
  id: `verkehr-bahn-m${n}`,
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
  id: `verkehr-bahn-o${n}`,
  prompt,
  lowLabel,
  highLabel,
  unit,
  items: items.map(([label, value]) => ({ label, value })),
})

const category: Category = {
  id: 'verkehr-bahn',
  name: 'Verkehr & Bahn',
  group: 'Schweiz',
  scope: 'schweiz',
  icon: 'TrainFront',
  match: [
    match(1, 'Auf welcher Strecke fährt die Bahn?', [
      ['Glacier Express', 'Zermatt–St. Moritz'],
      ['Bernina Express', 'Chur–Tirano'],
      ['Pilatusbahn', 'Alpnachstad–Pilatus'],
      ['Jungfraubahn', 'Kleine Scheidegg–Jungfraujoch'],
    ], 'Zürich–Chur'),
    match(2, 'Welche Bergbahn verbindet welche Orte?', [
      ['Gornergratbahn', 'Zermatt–Gornergrat'],
      ['Rigi-Bahn', 'Vitznau–Rigi'],
      ['Arosabahn', 'Chur–Arosa'],
      ['Brienz Rothorn Bahn', 'Brienz–Rothorn'],
    ], 'Wilderswil–Schynige Platte'),
    match(3, 'Von welchem Ort aus fährt die Bahn auf den Berg?', [
      ['Titlis', 'Engelberg'],
      ['Säntis', 'Schwägalp'],
      ['Gornergrat', 'Zermatt'],
      ['Jungfraujoch', 'Kleine Scheidegg'],
    ], 'Pontresina'),
    match(4, 'Welche Besonderheit hat die Bahn?', [
      ['Pilatusbahn', 'Steilste Zahnradbahn'],
      ['Jungfraubahn', 'Höchster Bahnhof Europas'],
      ['Rigi-Bahn', 'Erste Bergbahn Europas'],
      ['Rhätische Bahn', 'UNESCO-Welterbe'],
    ], 'Längste Standseilbahn'),
    match(5, 'Wann wurde die Bahn eröffnet?', [
      ['Rigi-Bahn', '1871'],
      ['Pilatusbahn', '1889'],
      ['Jungfraubahn', '1912'],
      ['Glacier Express', '1930'],
    ], '1898'),
    match(6, 'Wie lang ist der Tunnel ungefähr?', [
      ['Gotthard-Basistunnel', '57 km'],
      ['Lötschberg-Basistunnel', '35 km'],
      ['Gotthard-Strassentunnel', '17 km'],
      ['Seelisbergtunnel', '9 km'],
    ], '25 km'),
    match(7, 'Welche Länge gehört zu welchem Tunnel?', [
      ['Gotthard-Basistunnel', '57 km'],
      ['Simplontunnel', '20 km'],
      ['Seelisbergtunnel', '9 km'],
      ['Albulatunnel', '6 km'],
    ], '40 km'),
    match(8, 'In welchem Jahr wurde der Tunnel eröffnet?', [
      ['Gotthard-Eisenbahntunnel', '1882'],
      ['Simplontunnel', '1906'],
      ['Gotthard-Strassentunnel', '1980'],
      ['Gotthard-Basistunnel', '2016'],
    ], '1957'),
    match(9, 'Welches Eröffnungsjahr gehört zu welchem Tunnel?', [
      ['Grosser-St.-Bernhard-Tunnel', '1964'],
      ['Vereinatunnel', '1999'],
      ['Lötschberg-Basistunnel', '2007'],
      ['Ceneri-Basistunnel', '2020'],
    ], '1980'),
    match(10, 'Unter welchem Pass führt der Tunnel durch?', [
      ['Gotthard-Strassentunnel', 'Gotthardpass'],
      ['Grosser-St.-Bernhard-Tunnel', 'Grosser St. Bernhard'],
      ['San-Bernardino-Tunnel', 'San-Bernardino-Pass'],
      ['Simplontunnel', 'Simplonpass'],
    ], 'Julierpass'),
    match(11, 'Welche Kantone verbindet der Pass?', [
      ['Gotthardpass', 'Uri und Tessin'],
      ['Klausenpass', 'Uri und Glarus'],
      ['Grimselpass', 'Bern und Wallis'],
      ['Sustenpass', 'Bern und Uri'],
    ], 'Graubünden und Tessin'),
    match(12, 'Zwischen welchen Kantonen liegt der Pass?', [
      ['Furkapass', 'Uri und Wallis'],
      ['Brünigpass', 'Bern und Obwalden'],
      ['Nufenenpass', 'Wallis und Tessin'],
      ['Oberalppass', 'Uri und Graubünden'],
    ], 'Glarus und Schwyz'),
    match(13, 'Welcher Flughafen gehört zu welcher Schweizer Stadt?', [
      ['Kloten', 'Zürich'],
      ['Cointrin', 'Genf'],
      ['Belp', 'Bern'],
      ['Agno', 'Lugano'],
    ], 'Basel'),
    match(14, 'Welcher Flughafen liegt bei welcher Stadt?', [
      ['Schiphol', 'Amsterdam'],
      ['Heathrow', 'London'],
      ['Fiumicino', 'Rom'],
      ['Barajas', 'Madrid'],
    ], 'Lissabon'),
    match(15, 'Zu welcher Stadt gehört der Flughafen?', [
      ['Charles de Gaulle', 'Paris'],
      ['John F. Kennedy', 'New York'],
      ['Changi', 'Singapur'],
      ['Haneda', 'Tokio'],
    ], 'Dubai'),
    match(16, 'Aus welchem Land stammt die Fluggesellschaft?', [
      ['Lufthansa', 'Deutschland'],
      ['KLM', 'Niederlande'],
      ['Qantas', 'Australien'],
      ['Iberia', 'Spanien'],
    ], 'Portugal'),
    match(17, 'Welches Land gehört zu welcher Airline?', [
      ['Swiss', 'Schweiz'],
      ['Austrian', 'Österreich'],
      ['Air France', 'Frankreich'],
      ['Emirates', 'Vereinigte Arabische Emirate'],
    ], 'Katar'),
    match(18, 'Welche Strecke deckt die Autobahn ab?', [
      ['A1', 'Genf–St. Margrethen'],
      ['A2', 'Basel–Chiasso'],
      ['A3', 'Basel–Sargans'],
      ['A9', 'Lausanne–Simplon'],
    ], 'Bern–Thun'),
    match(19, 'In welcher Stadt steht die Brücke?', [
      ['Kapellbrücke', 'Luzern'],
      ['Pont du Mont-Blanc', 'Genf'],
      ['Mittlere Brücke', 'Basel'],
      ['Kornhausbrücke', 'Bern'],
    ], 'Zürich'),
    match(20, 'In welchem Land fährt die Hochgeschwindigkeitsbahn?', [
      ['TGV', 'Frankreich'],
      ['ICE', 'Deutschland'],
      ['Shinkansen', 'Japan'],
      ['Frecciarossa', 'Italien'],
    ], 'Spanien'),
    match(21, 'Welche Strecke befährt der berühmte Zug?', [
      ['Transsibirische Eisenbahn', 'Moskau–Wladiwostok'],
      ['Eurostar', 'London–Paris'],
      ['Glacier Express', 'Zermatt–St. Moritz'],
      ['Orient-Express', 'Paris–Istanbul'],
    ], 'Berlin–Rom'),
    match(22, 'Wer erfand oder baute was?', [
      ['Auguste Piccard', 'Stratosphärenballon'],
      ['Niklaus Riggenbach', 'Zahnradbahn'],
      ['Karl Benz', 'Automobil'],
      ['Gebrüder Wright', 'Motorflugzeug'],
    ], 'Dampfschiff'),
  ],
  order: [
    order(1, 'Ordne die Tunnel nach ihrer Länge.', 'kürzer', 'länger', 'km', [
      ['Albulatunnel', 6],
      ['Seelisbergtunnel', 9],
      ['Gotthard-Strassentunnel', 17],
      ['Lötschberg-Basistunnel', 35],
      ['Gotthard-Basistunnel', 57],
    ]),
    order(2, 'Ordne die Tunnel nach ihrer Eröffnung.', 'früher', 'später', '', [
      ['Gotthard-Eisenbahntunnel', 1882],
      ['Simplontunnel', 1906],
      ['Gotthard-Strassentunnel', 1980],
      ['Lötschberg-Basistunnel', 2007],
      ['Gotthard-Basistunnel', 2016],
    ]),
    order(3, 'Ordne die Bergbahnen nach ihrer Eröffnung.', 'früher', 'später', '', [
      ['Rigi-Bahn', 1871],
      ['Pilatusbahn', 1889],
      ['Gornergratbahn', 1898],
      ['Jungfraubahn bis zum Joch', 1912],
      ['Schilthornbahn', 1967],
    ]),
    order(4, 'Ordne die Ausflugsziele nach ihrer Höhe.', 'tiefer', 'höher', 'm ü. M.', [
      ['Rigi', 1798],
      ['Säntis', 2502],
      ['Titlis', 3238],
      ['Jungfraujoch', 3454],
      ['Klein Matterhorn', 3883],
    ]),
    order(5, 'Ordne die Pässe nach ihrer Höhe.', 'tiefer', 'höher', 'm ü. M.', [
      ['Brünigpass', 1008],
      ['Klausenpass', 1948],
      ['Gotthardpass', 2107],
      ['Flüelapass', 2383],
      ['Nufenenpass', 2478],
    ]),
    order(6, 'Ordne die Bahnhöfe auf dem Weg zum Jungfraujoch nach ihrer Höhe.', 'tiefer', 'höher', 'm ü. M.', [
      ['Interlaken Ost', 567],
      ['Wengen', 1274],
      ['Kleine Scheidegg', 2061],
      ['Eigergletscher', 2320],
      ['Jungfraujoch', 3454],
    ]),
    order(7, 'Ordne die Bahnen nach ihrer Eröffnung.', 'früher', 'später', '', [
      ['Stockton–Darlington', 1825],
      ['Spanisch-Brötli-Bahn', 1847],
      ['Gotthardbahn', 1882],
      ['Shinkansen', 1964],
      ['Eurostar', 1994],
    ]),
    order(8, 'Ordne die Meilensteine der Luftfahrt zeitlich.', 'früher', 'später', '', [
      ['Erste Ballonfahrt mit Menschen', 1783],
      ['Erster Motorflug der Gebrüder Wright', 1903],
      ['Lindberghs Atlantikflug', 1927],
      ['Erstflug der Concorde', 1969],
      ['Weltumrundung der Solar Impulse', 2016],
    ]),
  ],
  place: [],
}

export default category
