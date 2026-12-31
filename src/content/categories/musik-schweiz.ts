import type { Category, MatchQuestion, OrderQuestion } from '../types'

const m = (n: number, prompt: string, pairs: [string, string][], decoy: string): MatchQuestion => ({
  id: `musik-schweiz-m${n}`,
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
  id: `musik-schweiz-o${n}`,
  prompt,
  lowLabel,
  highLabel,
  unit,
  items: items.map(([label, value]) => ({ label, value })),
})

const category: Category = {
  id: 'musik-schweiz',
  name: 'Musik & Volkskultur',
  group: 'Kultur',
  scope: 'schweiz',
  icon: 'Music',
  match: [
    m(1, 'Was für ein Instrument ist das?', [
      ['Alphorn', 'Blasinstrument aus Holz'],
      ['Hackbrett', 'Saiteninstrument mit Klöppeln'],
      ['Schwyzerörgeli', 'Diatonische Handorgel'],
      ['Maultrommel', 'Zungeninstrument'],
    ], 'Tasteninstrument'),
    m(2, 'Was bedeutet der Begriff aus der Jodelwelt?', [
      ['Naturjodel', 'Silben ohne Wortbedeutung'],
      ['Jodellied', 'Strophen mit Text'],
      ['Jodlerklub', 'Chor für Jodellieder'],
      ['Jodlerfest', 'Treffen von Jodlern'],
    ], 'Gitarrenabend'),
    m(3, 'In welcher Stadt findet das Festival statt?', [
      ['Montreux Jazz Festival', 'Montreux'],
      ['Paléo', 'Nyon'],
      ['Gurtenfestival', 'Bern'],
      ['Openair St. Gallen', 'St. Gallen'],
    ], 'Zürich'),
    m(4, 'Wo findet das Festival statt?', [
      ['Moon and Stars', 'Locarno'],
      ['Open Air Frauenfeld', 'Frauenfeld'],
      ['Heitere Open Air', 'Zofingen'],
      ['Greenfield Festival', 'Interlaken'],
    ], 'Thun'),
    m(5, 'Welche Musikrichtung spielt die Band oder der Künstler?', [
      ['Krokus', 'Hard Rock'],
      ['Yello', 'Elektropop'],
      ['Patent Ochsner', 'Mundartrock'],
      ['Bligg', 'Mundart-Hip-Hop'],
    ], 'Reggae'),
    m(6, 'Aus welcher Stadt stammt die Band?', [
      ['Züri West', 'Bern'],
      ['Gotthard', 'Lugano'],
      ['Krokus', 'Solothurn'],
      ['Yello', 'Zürich'],
    ], 'Basel'),
    m(7, 'Welcher Titel stammt von welchem Künstler?', [
      ['Mani Matter', 'Dr Eskimo'],
      ['Stephan Eicher', 'Déjeuner en paix'],
      ['Patent Ochsner', 'W. Nuss vo Bümpliz'],
      ['Lo & Leduc', '079'],
    ], 'Heidi-Lied'),
    m(8, 'Welches Werk stammt von welchem Komponisten?', [
      ['Arthur Honegger', 'Pacific 231'],
      ['Frank Martin', 'Petite symphonie concertante'],
      ['Othmar Schoeck', 'Penthesilea'],
      ['Ernest Bloch', 'Schelomo'],
    ], 'Bolero'),
    m(9, 'Wie wird das Instrument gespielt?', [
      ['Alphorn', 'Mit Kesselmundstück angeblasen'],
      ['Hackbrett', 'Mit zwei Klöppeln geschlagen'],
      ['Schwyzerörgeli', 'Mit Balg und Knöpfen'],
      ['Maultrommel', 'Zunge wird gezupft'],
    ], 'Mit dem Bogen gestrichen'),
    m(10, 'Welche Musik steht im Zentrum des Festivals?', [
      ['Open Air Frauenfeld', 'Hip-Hop'],
      ['Lucerne Festival', 'Klassik'],
      ['Montreux Jazz Festival', 'Jazz'],
      ['Zermatt Unplugged', 'Akustische Konzerte'],
    ], 'Heavy Metal'),
    m(11, 'In welcher Stadt steht der Konzertsaal?', [
      ['KKL', 'Luzern'],
      ['Tonhalle', 'Zürich'],
      ['Victoria Hall', 'Genf'],
      ['Stadtcasino', 'Basel'],
    ], 'Bern'),
    m(12, 'Wer singt in welcher Band?', [
      ['Büne Huber', 'Patent Ochsner'],
      ['Kuno Lauener', 'Züri West'],
      ['Marc Storace', 'Krokus'],
      ['Dieter Meier', 'Yello'],
    ], 'Gotthard'),
    m(13, 'Welche Musikrichtung passt?', [
      ['Eluveitie', 'Folk Metal'],
      ['DJ Bobo', 'Eurodance'],
      ['Stress', 'Rap'],
      ['Mani Matter', 'Chanson auf Berndeutsch'],
    ], 'Schlager'),
    m(14, 'Welche Musikrichtung gehört zur Band?', [
      ['Gotthard', 'Hard Rock'],
      ['Celtic Frost', 'Extreme Metal'],
      ['Lo & Leduc', 'Mundart-Pop'],
      ['DJ Antoine', 'Elektro'],
    ], 'Country'),
    m(15, 'Wo findet das Festival statt?', [
      ['Zermatt Unplugged', 'Zermatt'],
      ['Lucerne Festival', 'Luzern'],
      ['Verbier Festival', 'Verbier'],
      ['Baloise Session', 'Basel'],
    ], 'Davos'),
    m(16, 'In welchem Kanton liegt das Festival?', [
      ['Open Air Gampel', 'Wallis'],
      ['Open Air Frauenfeld', 'Thurgau'],
      ['Heitere Open Air', 'Aargau'],
      ['Paléo', 'Waadt'],
    ], 'Zürich'),
    m(17, 'Wer gehört zu welcher Band?', [
      ['Boris Blank', 'Yello'],
      ['Steve Lee', 'Gotthard'],
      ['Kuno Lauener', 'Züri West'],
      ['Chris von Rohr', 'Krokus'],
    ], 'Patent Ochsner'),
    m(18, 'Mit welchem Lied trat die Künstlerin oder der Künstler beim Eurovision Song Contest an?', [
      ['Nemo', 'The Code'],
      ['Lys Assia', 'Refrain'],
      ['Céline Dion', 'Ne partez pas sans moi'],
      ['Luca Hänni', 'She Got Me'],
    ], 'Tout l’univers'),
    m(19, 'Welcher Hit stammt von welchem Künstler?', [
      ['DJ Bobo', 'Somebody Dance with Me'],
      ['Yello', 'Oh Yeah'],
      ['Krokus', 'Screaming in the Night'],
      ['Gotthard', 'One Life, One Soul'],
    ], 'Smoke on the Water'),
    m(20, 'In welcher Stadt steht die Konzertlocation?', [
      ['Hallenstadion', 'Zürich'],
      ['Bierhübeli', 'Bern'],
      ['Les Docks', 'Lausanne'],
      ['Z7', 'Pratteln'],
    ], 'Chur'),
    m(21, 'Wer hat was gegründet oder geprägt?', [
      ['Claude Nobs', 'Montreux Jazz Festival'],
      ['Paul Sacher', 'Basler Kammerorchester'],
      ['Ernest Ansermet', 'Orchestre de la Suisse Romande'],
      ['Dieter Meier', 'Yello'],
    ], 'Gurtenfestival'),
    m(22, 'Was bedeutet der Begriff der Volksmusik?', [
      ['Ländler', 'Traditioneller Volkstanz'],
      ['Kuhreihen', 'Lockgesang der Hirten'],
      ['Alpsegen', 'Gebetsruf der Älpler'],
      ['Streichmusik', 'Ländlerensemble mit Streichern'],
    ], 'Operette'),
    m(23, 'In welchem Ort findet das Festival statt?', [
      ['Menuhin Festival', 'Gstaad'],
      ['Murten Classics', 'Murten'],
      ['Davos Festival', 'Davos'],
      ['Lucerne Festival', 'Luzern'],
    ], 'Zermatt'),
    m(24, 'Welches Werk gehört zu welchem Komponisten?', [
      ['Alberik Zwyssig', 'Schweizerpsalm'],
      ['Arthur Honegger', 'Pacific 231'],
      ['Ernest Bloch', 'Schelomo'],
      ['Othmar Schoeck', 'Penthesilea'],
    ], 'Bolero'),
    m(25, 'Wo findet das Festival statt?', [
      ['Openair St. Gallen', 'Sittertobel'],
      ['Gurtenfestival', 'Hausberg von Bern'],
      ['Paléo', 'Plaine de l’Asse'],
      ['Greenfield Festival', 'Flugplatz Interlaken'],
    ], 'Bürkliplatz'),
  ],
  order: [
    o(1, 'Ordne die Festivals nach ihrer Gründung.', 'früher', 'später', '', [
      ['Lucerne Festival', 1938],
      ['Montreux Jazz Festival', 1967],
      ['Paléo', 1976],
      ['Gurtenfestival', 1977],
      ['Verbier Festival', 1994],
    ]),
    o(2, 'Ordne die Musikerinnen und Musiker nach ihrem Geburtsjahr.', 'früher geboren', 'später geboren', '', [
      ['Mani Matter', 1936],
      ['Polo Hofer', 1945],
      ['Stephan Eicher', 1960],
      ['Stress', 1977],
      ['Luca Hänni', 1994],
    ]),
    o(3, 'Ordne die Eurovision-Auftritte der Schweiz nach ihrem Jahr.', 'früher', 'später', '', [
      ['Lys Assia', 1956],
      ['Céline Dion', 1988],
      ['Luca Hänni', 2019],
      ['Gjon’s Tears', 2021],
      ['Nemo', 2024],
    ]),
  ],
  place: [],
}

export default category
