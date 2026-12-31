import type { Category, MatchQuestion, OrderQuestion } from '../types'

type P = [string, string]

const match = (n: number, prompt: string, pairs: P[], decoy: string): MatchQuestion => ({
  id: `essen-welt-m${n}`,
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
  id: `essen-welt-o${n}`,
  prompt,
  lowLabel,
  highLabel,
  unit,
  items: items.map(([label, value]) => ({ label, value })),
})

const category: Category = {
  id: 'essen-welt',
  name: 'Essen & Trinken Welt',
  group: 'Kultur',
  scope: 'welt',
  icon: 'Utensils',
  match: [
    match(1, 'Aus welchem Land stammt das Gericht?', [
      ['Sushi', 'Japan'],
      ['Paella', 'Spanien'],
      ['Gulasch', 'Ungarn'],
      ['Moussaka', 'Griechenland'],
    ], 'Indien'),
    match(2, 'Welches Gericht gehört zu welchem Land?', [
      ['Kimchi', 'Südkorea'],
      ['Pad Thai', 'Thailand'],
      ['Pho', 'Vietnam'],
      ['Peking-Ente', 'China'],
    ], 'Japan'),
    match(3, 'Woher kommt diese Spezialität?', [
      ['Poutine', 'Kanada'],
      ['Feijoada', 'Brasilien'],
      ['Ceviche', 'Peru'],
      ['Tacos', 'Mexiko'],
    ], 'Argentinien'),
    match(4, 'Welches Land steht hinter dem Gericht?', [
      ['Wiener Schnitzel', 'Österreich'],
      ['Fish and Chips', 'England'],
      ['Tajine', 'Marokko'],
      ['Pizza', 'Italien'],
    ], 'Frankreich'),
    match(5, 'Aus welchem Land kommt der Käse?', [
      ['Gouda', 'Niederlande'],
      ['Camembert', 'Frankreich'],
      ['Parmesan', 'Italien'],
      ['Feta', 'Griechenland'],
    ], 'Dänemark'),
    match(6, 'Welcher Käse gehört zu welchem Land?', [
      ['Emmentaler', 'Schweiz'],
      ['Cheddar', 'England'],
      ['Manchego', 'Spanien'],
      ['Havarti', 'Dänemark'],
    ], 'Deutschland'),
    match(7, 'Welche Käsesorte stammt aus welchem Land?', [
      ['Roquefort', 'Frankreich'],
      ['Gorgonzola', 'Italien'],
      ['Halloumi', 'Zypern'],
      ['Stilton', 'England'],
    ], 'Norwegen'),
    match(8, 'Woher stammt dieser Käse?', [
      ['Mozzarella', 'Italien'],
      ['Edamer', 'Niederlande'],
      ['Appenzeller', 'Schweiz'],
      ['Brie', 'Frankreich'],
    ], 'Österreich'),
    match(9, 'Aus welchem Land stammt das Getränk?', [
      ['Sake', 'Japan'],
      ['Tequila', 'Mexiko'],
      ['Ouzo', 'Griechenland'],
      ['Guinness', 'Irland'],
    ], 'Spanien'),
    match(10, 'Welches Getränk gehört zu welchem Land?', [
      ['Caipirinha', 'Brasilien'],
      ['Mojito', 'Kuba'],
      ['Rooibos', 'Südafrika'],
      ['Bubble Tea', 'Taiwan'],
    ], 'Thailand'),
    match(11, 'Woher kommt das Getränk?', [
      ['Pilsner', 'Tschechien'],
      ['Grappa', 'Italien'],
      ['Raki', 'Türkei'],
      ['Sangria', 'Spanien'],
    ], 'Griechenland'),
    match(12, 'Aus welchem Land stammen Tee und Kaffee?', [
      ['Matcha', 'Japan'],
      ['Darjeeling', 'Indien'],
      ['Espresso', 'Italien'],
      ['Rooibos', 'Südafrika'],
    ], 'Kenia'),
    match(13, 'Woher stammt dieses Gewürz?', [
      ['Wasabi', 'Japan'],
      ['Zimt', 'Sri Lanka'],
      ['Muskatnuss', 'Indonesien'],
      ['Pfeffer', 'Indien'],
    ], 'Mexiko'),
    match(14, 'Welche Zutat gehört zu welchem Gericht?', [
      ['Basilikum', 'Pesto'],
      ['Kichererbsen', 'Falafel'],
      ['Safran', 'Paella'],
      ['Wasabi', 'Sushi'],
    ], 'Moussaka'),
    match(15, 'Welche Hauptzutat steckt in welchem Gericht?', [
      ['Aubergine', 'Moussaka'],
      ['Mais', 'Polenta'],
      ['Kichererbsen', 'Hummus'],
      ['Weisskohl', 'Sauerkraut'],
    ], 'Gnocchi'),
    match(16, 'Aus welchem Land stammt die Süssspeise?', [
      ['Sachertorte', 'Österreich'],
      ['Tiramisu', 'Italien'],
      ['Churros', 'Spanien'],
      ['Mochi', 'Japan'],
    ], 'Frankreich'),
    match(17, 'Welches Gebäck oder Dessert gehört zu welchem Land?', [
      ['Waffeln', 'Belgien'],
      ['Brownie', 'USA'],
      ['Éclair', 'Frankreich'],
      ['Stollen', 'Deutschland'],
    ], 'Schweiz'),
    match(18, 'Woraus wird das Getränk hergestellt?', [
      ['Sake', 'Reis'],
      ['Tequila', 'Agave'],
      ['Rum', 'Zuckerrohr'],
      ['Wein', 'Trauben'],
    ], 'Mais'),
    match(19, 'Woraus wird das Lebensmittel gemacht?', [
      ['Tofu', 'Sojabohnen'],
      ['Käse', 'Milch'],
      ['Sauerkraut', 'Weisskohl'],
      ['Marzipan', 'Mandeln'],
    ], 'Kartoffeln'),
    match(20, 'Aus welcher Zutat besteht die Spezialität?', [
      ['Hummus', 'Kichererbsen'],
      ['Guacamole', 'Avocado'],
      ['Polenta', 'Mais'],
      ['Kimchi', 'Chinakohl'],
    ], 'Linsen'),
    match(21, 'Aus welchem Land stammt das Brot?', [
      ['Baguette', 'Frankreich'],
      ['Ciabatta', 'Italien'],
      ['Pumpernickel', 'Deutschland'],
      ['Tortilla', 'Mexiko'],
    ], 'Österreich'),
    match(22, 'Aus welchem Land stammt die Suppe?', [
      ['Gazpacho', 'Spanien'],
      ['Minestrone', 'Italien'],
      ['Misosuppe', 'Japan'],
      ['Zwiebelsuppe', 'Frankreich'],
    ], 'Portugal'),
  ],
  order: [
    order(1, 'Ordne die Chilisorten von mild nach scharf.', 'milder', 'schärfer', 'Scoville', [
      ['Gemüsepaprika', 0],
      ['Jalapeño', 5000],
      ['Cayennepfeffer', 40000],
      ['Habanero', 200000],
      ['Carolina Reaper', 1500000],
    ]),
    order(2, 'Ordne die Lebensmittel nach Energiegehalt pro 100 Gramm.', 'weniger', 'mehr', 'kcal', [
      ['Gurke', 15],
      ['Apfel', 52],
      ['Reis (gekocht)', 130],
      ['Emmentaler', 400],
      ['Olivenöl', 900],
    ]),
    order(3, 'Ordne die Getränke und Produkte nach ihrer Einführung.', 'früher', 'später', '', [
      ['Coca-Cola', 1886],
      ['Pepsi', 1898],
      ['Ovomaltine', 1904],
      ['Nutella', 1964],
      ['Red Bull', 1987],
    ]),
    order(4, 'Ordne die Getränke nach ihrem üblichen Alkoholgehalt.', 'weniger', 'mehr', '% vol', [
      ['Bier', 5],
      ['Wein', 12],
      ['Portwein', 20],
      ['Whisky', 40],
      ['Absinth', 70],
    ]),
    order(5, 'Ordne die Schweizer Marken nach ihrer Gründung oder Erfindung.', 'früher', 'später', '', [
      ['Cailler-Schokolade', 1819],
      ['Milchschokolade', 1875],
      ['Toblerone', 1908],
      ['Ricola', 1930],
      ['Rivella', 1952],
    ]),
    order(6, 'Ordne die Lebensmittel nach ihrem Wassergehalt.', 'weniger', 'mehr', '% Wasser', [
      ['Honig', 17],
      ['Brot', 40],
      ['Kartoffel', 78],
      ['Milch', 87],
      ['Gurke', 96],
    ]),
    order(7, 'Ordne die Lebensmittel nach ihrem Eiweissgehalt pro 100 Gramm.', 'weniger', 'mehr', 'g', [
      ['Banane', 1],
      ['Milch', 3],
      ['Ei', 13],
      ['Hühnerbrust', 23],
      ['Parmesan', 36],
    ]),
    order(8, 'Ordne die Marken und Ideen nach ihrem Beginn.', 'früher', 'später', '', [
      ['Maggi-Würze', 1886],
      ['Guide Michelin', 1900],
      ['McDonald’s', 1940],
      ['Starbucks', 1971],
      ['Max Havelaar Schweiz', 1992],
    ]),
  ],
  place: [],
}

export default category
