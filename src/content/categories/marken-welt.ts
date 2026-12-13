import type { Category, MatchQuestion, OrderQuestion } from '../types'

type P = [string, string]

const match = (n: number, prompt: string, pairs: P[], decoy: string): MatchQuestion => ({
  id: `marken-welt-m${n}`,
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
  id: `marken-welt-o${n}`,
  prompt,
  lowLabel,
  highLabel,
  unit,
  items: items.map(([label, value]) => ({ label, value })),
})

const category: Category = {
  id: 'marken-welt',
  name: 'Marken & Firmen der Welt',
  group: 'Wissen',
  scope: 'welt',
  icon: 'Briefcase',
  match: [
    match(1, 'Aus welchem Land stammt die Marke?', [
      ['Toyota', 'Japan'],
      ['Volkswagen', 'Deutschland'],
      ['Volvo', 'Schweden'],
      ['Fiat', 'Italien'],
    ], 'Südkorea'),
    match(2, 'In welchem Land wurde die Firma gegründet?', [
      ['Samsung', 'Südkorea'],
      ['Nokia', 'Finnland'],
      ['Ikea', 'Schweden'],
      ['Philips', 'Niederlande'],
    ], 'Dänemark'),
    match(3, 'Woher kommt die Marke?', [
      ['Zara', 'Spanien'],
      ['Adidas', 'Deutschland'],
      ['Nike', 'USA'],
      ['Lacoste', 'Frankreich'],
    ], 'Grossbritannien'),
    match(4, 'Aus welchem Land kommt das Modelabel?', [
      ['Burberry', 'Grossbritannien'],
      ['Gucci', 'Italien'],
      ['Chanel', 'Frankreich'],
      ['Uniqlo', 'Japan'],
    ], 'Spanien'),
    match(5, 'Welches Land steht hinter der Marke?', [
      ['Lego', 'Dänemark'],
      ['Nestlé', 'Schweiz'],
      ['Heineken', 'Niederlande'],
      ['Ferrari', 'Italien'],
    ], 'Belgien'),
    match(6, 'Aus welchem Land stammt der Konzern?', [
      ['Sony', 'Japan'],
      ['Siemens', 'Deutschland'],
      ['Tata', 'Indien'],
      ['Huawei', 'China'],
    ], 'Taiwan'),
    match(7, 'Woher kommt das Getränk?', [
      ['Coca-Cola', 'USA'],
      ['Red Bull', 'Österreich'],
      ['Guinness', 'Irland'],
      ['Carlsberg', 'Dänemark'],
    ], 'Kanada'),
    match(8, 'Aus welchem Land stammt die Marke?', [
      ['Omega', 'Schweiz'],
      ['BMW', 'Deutschland'],
      ['Rolls-Royce', 'Grossbritannien'],
      ['Renault', 'Frankreich'],
    ], 'Italien'),
    match(9, 'Wer hat die Firma gegründet?', [
      ['Ford', 'Henry Ford'],
      ['Ferrari', 'Enzo Ferrari'],
      ['Chanel', 'Coco Chanel'],
      ['Siemens', 'Werner von Siemens'],
    ], 'Karl Lagerfeld'),
    match(10, 'Welche Firma hat diese Person gegründet?', [
      ['Ingvar Kamprad', 'Ikea'],
      ['Soichiro Honda', 'Honda'],
      ['Levi Strauss', 'Levi’s'],
      ['Ole Kirk Christiansen', 'Lego'],
    ], 'Sony'),
    match(11, 'Welche Marke geht auf diese Person zurück?', [
      ['Adi Dassler', 'Adidas'],
      ['Rudolf Dassler', 'Puma'],
      ['Henri Nestlé', 'Nestlé'],
      ['Konosuke Matsushita', 'Panasonic'],
    ], 'Reebok'),
    match(12, 'Wer gründete welche Firma?', [
      ['Jeff Bezos', 'Amazon'],
      ['Sam Walton', 'Walmart'],
      ['Michael Dell', 'Dell'],
      ['Colonel Sanders', 'KFC'],
    ], 'Starbucks'),
    match(13, 'Welches Produkt gehört zur Marke?', [
      ['Nivea', 'Hautpflege'],
      ['Colgate', 'Zahnpasta'],
      ['Gillette', 'Rasierer'],
      ['Pampers', 'Windeln'],
    ], 'Waschmittel'),
    match(14, 'Was verkauft die Marke?', [
      ['Nutella', 'Nuss-Nougat-Creme'],
      ['Haribo', 'Fruchtgummi'],
      ['Oreo', 'Doppelkeks'],
      ['Pringles', 'Chips'],
    ], 'Schokoriegel'),
    match(15, 'Wofür ist die Firma bekannt?', [
      ['Boeing', 'Flugzeuge'],
      ['Nintendo', 'Spielkonsolen'],
      ['Canon', 'Fotokameras'],
      ['Michelin', 'Reifen'],
    ], 'Fernseher'),
    match(16, 'Welche Branche passt zur Firma?', [
      ['Netflix', 'Videostreaming'],
      ['Spotify', 'Musikstreaming'],
      ['Visa', 'Zahlungsverkehr'],
      ['Airbnb', 'Ferienunterkünfte'],
    ], 'Fahrdienst'),
    match(17, 'Welches Produkt steht hinter der Marke?', [
      ['Lindt', 'Schokolade'],
      ['Nespresso', 'Kaffeekapseln'],
      ['Heineken', 'Bier'],
      ['Moët & Chandon', 'Champagner'],
    ], 'Whisky'),
    match(18, 'Was stellt die Marke her?', [
      ['Bic', 'Kugelschreiber'],
      ['Ikea', 'Möbel'],
      ['Lego', 'Bausteine'],
      ['Dyson', 'Staubsauger'],
    ], 'Sportschuhe'),
    match(19, 'Wo hat die Firma ihren Hauptsitz?', [
      ['Volkswagen', 'Wolfsburg'],
      ['Adidas', 'Herzogenaurach'],
      ['Lego', 'Billund'],
      ['Nestlé', 'Vevey'],
    ], 'Stuttgart'),
    match(20, 'Womit hat die Firma ursprünglich begonnen?', [
      ['Nintendo', 'Spielkarten'],
      ['Nokia', 'Papierherstellung'],
      ['Toyota', 'Webstühle'],
      ['Lego', 'Holzspielzeug'],
    ], 'Seifen'),
    match(21, 'Welches Produkt gehört zur Schweizer Marke?', [
      ['Victorinox', 'Taschenmesser'],
      ['Ricola', 'Kräuterbonbons'],
      ['Rivella', 'Erfrischungsgetränk'],
      ['Toblerone', 'Schokolade'],
    ], 'Joghurt'),
  ],
  order: [
    order(1, 'Ordne die Firmen nach ihrem Gründungsjahr.', 'früher', 'später', '', [
      ['Nestlé', 1866],
      ['Coca-Cola', 1886],
      ['Ford', 1903],
      ['Disney', 1923],
      ['Ikea', 1943],
    ]),
    order(2, 'Ordne die Unternehmen nach ihrer Gründung.', 'früher', 'später', '', [
      ['Siemens', 1847],
      ['Ford', 1903],
      ['Toyota', 1937],
      ['Apple', 1976],
      ['Amazon', 1994],
    ]),
    order(3, 'Ordne die Firmen nach ihrem Gründungsjahr.', 'früher', 'später', '', [
      ['Nintendo', 1889],
      ['Lego', 1932],
      ['Samsung', 1938],
      ['Sony', 1946],
      ['Google', 1998],
    ]),
    order(4, 'Ordne die Konzerne nach ihrer Gründung.', 'früher', 'später', '', [
      ['Starbucks', 1971],
      ['Microsoft', 1975],
      ['Netflix', 1997],
      ['Facebook', 2004],
      ['Airbnb', 2008],
    ]),
    order(5, 'Ordne die Schweizer Firmen nach ihrem Gründungsjahr.', 'früher', 'später', '', [
      ['Nestlé', 1866],
      ['Victorinox', 1884],
      ['Migros', 1925],
      ['Ricola', 1930],
      ['Swatch', 1983],
    ]),
    order(6, 'Ordne die Autohersteller nach ihrer Gründung.', 'früher', 'später', '', [
      ['Ford', 1903],
      ['BMW', 1916],
      ['Volkswagen', 1937],
      ['Lamborghini', 1963],
      ['Tesla', 2003],
    ]),
    order(7, 'Ordne die Modemarken nach ihrer Gründung.', 'früher', 'später', '', [
      ['Louis Vuitton', 1854],
      ['Chanel', 1910],
      ['H&M', 1947],
      ['Gap', 1969],
      ['Zara', 1975],
    ]),
    order(8, 'Ordne die Getränkemarken nach ihrer Gründung.', 'früher', 'später', '', [
      ['Guinness', 1759],
      ['Carlsberg', 1847],
      ['Heineken', 1864],
      ['Coca-Cola', 1886],
      ['Red Bull', 1984],
    ]),
    order(9, 'Ordne die Technikfirmen nach ihrem Gründungsjahr.', 'früher', 'später', '', [
      ['IBM', 1911],
      ['Hewlett-Packard', 1939],
      ['Intel', 1968],
      ['Adobe', 1982],
      ['Google', 1998],
    ]),
  ],
  place: [],
}

export default category
