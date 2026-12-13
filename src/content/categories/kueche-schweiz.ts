import type { Category, MatchQuestion, OrderQuestion } from '../types'

const m = (n: number, prompt: string, pairs: [string, string][], decoy: string): MatchQuestion => ({
  id: `kueche-schweiz-m${n}`,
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
  id: `kueche-schweiz-o${n}`,
  prompt,
  lowLabel,
  highLabel,
  unit,
  items: items.map(([label, value]) => ({ label, value })),
})

const category: Category = {
  id: 'kueche-schweiz',
  name: 'Schweizer Küche',
  group: 'Kultur',
  scope: 'schweiz',
  icon: 'Utensils',
  match: [
    m(1, 'Welche Spezialität gehört zu welchem Kanton?', [
      ['Capuns', 'Graubünden'],
      ['Papet vaudois', 'Waadt'],
      ['Raclette', 'Wallis'],
      ['Tirggel', 'Zürich'],
    ], 'Thurgau'),
    m(2, 'Welcher Käse stammt aus welcher Region?', [
      ['Gruyère', 'Freiburg'],
      ['Appenzeller', 'Appenzellerland'],
      ['Emmentaler', 'Emmental'],
      ['Sbrinz', 'Innerschweiz'],
    ], 'Tessin'),
    m(3, 'Welcher Käse gehört zu welchem Kanton?', [
      ['Raclette du Valais', 'Wallis'],
      ['Tilsiter', 'Thurgau'],
      ['Gruyère', 'Freiburg'],
      ['Appenzeller', 'Appenzell'],
    ], 'Schaffhausen'),
    m(4, 'Welche Zutat gehört zu welchem Gericht?', [
      ['Rüebli', 'Rüeblitorte'],
      ['Mangold', 'Capuns'],
      ['Zwiebeln', 'Zwiebelkuchen'],
      ['Kalbfleisch', 'Zürcher Geschnetzeltes'],
    ], 'Birchermüesli'),
    m(5, 'Was ist das für ein Produkt?', [
      ['Toblerone', 'Dreieckige Schokolade'],
      ['Ovomaltine', 'Malzgetränk'],
      ['Rivella', 'Getränk mit Milchserum'],
      ['Aromat', 'Streuwürze'],
    ], 'Kräuterbonbon'),
    m(6, 'Aus welchem Ort stammt die Marke?', [
      ['Ricola', 'Laufen'],
      ['Toblerone', 'Bern'],
      ['Cailler', 'Broc'],
      ['Maggi', 'Kemptthal'],
    ], 'Kilchberg'),
    m(7, 'Welcher Wein gehört zu welcher Region?', [
      ['Fendant', 'Wallis'],
      ['Dézaley', 'Waadt'],
      ['Merlot del Ticino', 'Tessin'],
      ['Räuschling', 'Zürichsee'],
    ], 'Bielersee'),
    m(8, 'Welches Getränk gehört zu welcher Region?', [
      ['Absinth', 'Val-de-Travers'],
      ['Damassine', 'Jura'],
      ['Abricotine', 'Wallis'],
      ['Alpenbitter', 'Appenzell'],
    ], 'Engadin'),
    m(9, 'Wer hat was erfunden?', [
      ['Daniel Peter', 'Milchschokolade'],
      ['Rodolphe Lindt', 'Conchiermaschine'],
      ['Julius Maggi', 'Fertigsuppen'],
      ['Henri Nestlé', 'Kindermehl'],
    ], 'Fertigfondue'),
    m(10, 'Wer steckt hinter welcher Erfindung?', [
      ['Bircher-Benner', 'Birchermüesli'],
      ['Albert Wander', 'Ovomaltine'],
      ['Theodor Tobler', 'Toblerone'],
      ['Julius Maggi', 'Maggi-Würze'],
    ], 'Rivella'),
    m(11, 'Was ist die Hauptzutat?', [
      ['Rösti', 'Kartoffeln'],
      ['Polenta', 'Maisgriess'],
      ['Geschnetzeltes', 'Kalbfleisch'],
      ['Gerstensuppe', 'Rollgerste'],
    ], 'Reis'),
    m(12, 'Welches Gerät gehört zu welchem Gericht?', [
      ['Caquelon', 'Käsefondue'],
      ['Röstiraffel', 'Rösti'],
      ['Spätzlibrett', 'Spätzli'],
      ['Raclette-Ofen', 'Raclette'],
    ], 'Capuns'),
    m(13, 'Welches Gebäck gehört zu welchem Kanton?', [
      ['Nusstorte', 'Graubünden'],
      ['Kirschtorte', 'Zug'],
      ['Rüeblitorte', 'Aargau'],
      ['Läckerli', 'Basel'],
    ], 'Thurgau'),
    m(14, 'Welche Fleischspezialität gehört zu welchem Kanton?', [
      ['Olma-Bratwurst', 'St. Gallen'],
      ['Longeole', 'Genf'],
      ['Saucisson vaudois', 'Waadt'],
      ['Bündnerfleisch', 'Graubünden'],
    ], 'Uri'),
    m(15, 'Was bedeuten diese Mahlzeiten auf Mundart?', [
      ['Zmorge', 'Frühstück'],
      ['Znüni', 'Zwischenmahlzeit am Vormittag'],
      ['Zvieri', 'Zwischenmahlzeit am Nachmittag'],
      ['Znacht', 'Abendessen'],
    ], 'Mittagessen'),
    m(16, 'Was bedeutet das Schweizer Wort?', [
      ['Anke', 'Butter'],
      ['Nidel', 'Rahm'],
      ['Weggli', 'Brötchen'],
      ['Poulet', 'Hähnchen'],
    ], 'Joghurt'),
    m(17, 'Was bedeutet das Schweizer Wort?', [
      ['Glace', 'Speiseeis'],
      ['Rüebli', 'Karotte'],
      ['Nüsslisalat', 'Feldsalat'],
      ['Peperoni', 'Paprika'],
    ], 'Zucchini'),
    m(18, 'Was ist das für ein Gebäck?', [
      ['Zopf', 'Geflochtenes Hefebrot'],
      ['Gipfeli', 'Croissant'],
      ['Birnbrot', 'Gebäck mit Birnenfüllung'],
      ['Bürli', 'Kleines Brötchen'],
    ], 'Brezel'),
    m(19, 'Welches Merkmal gehört zu welchem Käse?', [
      ['Emmentaler', 'Grosse Löcher'],
      ['Tête de Moine', 'Wird mit der Girolle gehobelt'],
      ['Vacherin Mont-d’Or', 'Kommt in einer Holzschachtel'],
      ['Sbrinz', 'Extrahart und lange gereift'],
    ], 'Blauer Schimmel'),
    m(20, 'In welcher Stadt wird das Bier gebraut?', [
      ['Feldschlösschen', 'Rheinfelden'],
      ['Appenzeller Bier', 'Appenzell'],
      ['Calanda', 'Chur'],
      ['Eichhof', 'Luzern'],
    ], 'Basel'),
    m(21, 'Aus welchem Kanton stammt das Mineralwasser?', [
      ['Henniez', 'Waadt'],
      ['Elmer', 'Glarus'],
      ['Eptinger', 'Baselland'],
      ['Valser', 'Graubünden'],
    ], 'Uri'),
    m(22, 'Was gehört in welches Fondue?', [
      ['Moitié-moitié', 'Gruyère und Vacherin'],
      ['Fondue chinoise', 'Fleisch in Brühe'],
      ['Fondue bourguignonne', 'Fleisch in heissem Öl'],
      ['Schoggifondue', 'Geschmolzene Schokolade'],
    ], 'Raclettekäse'),
    m(23, 'Welches Essen gehört zu welchem Brauch?', [
      ['Basler Fasnacht', 'Mehlsuppe'],
      ['Zibelemärit', 'Zwiebelkuchen'],
      ['Chilbi', 'Magenbrot'],
      ['Escalade', 'Marmite aus Schokolade'],
    ], 'Grittibänz'),
    m(24, 'Welches Unternehmen stellt was her?', [
      ['Ricola', 'Kräuterbonbons'],
      ['Kambly', 'Biscuits'],
      ['Läderach', 'Frischschokolade'],
      ['Maggi', 'Suppen und Würze'],
    ], 'Sirup'),
    m(25, 'Welche Spezialität gehört zu welcher Region?', [
      ['Appenzell', 'Biberli'],
      ['Basel', 'Läckerli'],
      ['Luzern', 'Chügelipastete'],
      ['Schaffhausen', 'Bölletünne'],
    ], 'Capuns'),
    m(26, 'Was bedeutet der Begriff von der Alp?', [
      ['Senn', 'Käser auf der Alp'],
      ['Alpabzug', 'Rückkehr des Viehs ins Tal'],
      ['Treichel', 'Grosse Kuhglocke'],
      ['Chäsi', 'Käserei'],
    ], 'Schafweide'),
    m(27, 'Was ist das für eine Süssigkeit?', [
      ['Luxemburgerli', 'Mini-Macaron von Sprüngli'],
      ['Tirggel', 'Flaches Honiggebäck mit Bild'],
      ['Läckerli', 'Lebkuchenartiges Gebäck aus Basel'],
      ['Magenbrot', 'Gewürzgebäck vom Jahrmarkt'],
    ], 'Mandelhörnchen'),
    m(28, 'Was wird typischerweise dazu serviert?', [
      ['Älplermagronen', 'Apfelmus'],
      ['Zürcher Geschnetzeltes', 'Rösti'],
      ['Raclette', 'Pellkartoffeln'],
      ['Fondue', 'Brotwürfel'],
    ], 'Sauerkraut'),
  ],
  order: [
    o(1, 'Ordne die Erfindungen und Gründungen nach ihrem Jahr.', 'früher', 'später', '', [
      ['Milchschokolade (Erfindung)', 1875],
      ['Maggi-Würze (Erfindung)', 1886],
      ['Ovomaltine (Erfindung)', 1904],
      ['Toblerone (Erfindung)', 1908],
      ['Rivella (Erfindung)', 1952],
    ]),
    o(2, 'Ordne die Schokoladenfirmen nach ihrer Gründung.', 'früher', 'später', '', [
      ['Cailler', 1819],
      ['Suchard', 1826],
      ['Frey', 1887],
      ['Tobler', 1899],
      ['Läderach', 1962],
    ]),
  ],
  place: [],
}

export default category
