import type { Category, MatchQuestion } from '../types'

const m = (n: number, prompt: string, pairs: [string, string][], decoy: string): MatchQuestion => ({
  id: `flaggen-welt-m${n}`,
  prompt,
  pairs: pairs.map(([target, answer]) => ({ target, answer })),
  decoy,
})

const category: Category = {
  id: 'flaggen-welt',
  name: 'Flaggen der Welt',
  group: 'Welt',
  scope: 'welt',
  icon: 'Flag',
  match: [
    m(1, 'Wie sieht die Flagge des Landes aus?', [
      ['Japan', 'Roter Kreis auf Weiss'],
      ['Schweden', 'Gelbes Kreuz auf Blau'],
      ['Italien', 'Grün-Weiss-Rot senkrecht'],
      ['Deutschland', 'Schwarz-Rot-Gold waagrecht'],
    ], 'Blau-Weiss-Rot senkrecht'),
    m(2, 'Welches Land hat diese Flagge?', [
      ['Blau-Weiss-Rot senkrecht', 'Frankreich'],
      ['Rot-Weiss-Blau waagrecht', 'Niederlande'],
      ['Weiss-Blau-Rot waagrecht', 'Russland'],
      ['Grün-Weiss-Orange senkrecht', 'Irland'],
    ], 'Ungarn'),
    m(3, 'Wie sieht die Flagge des Landes aus?', [
      ['Österreich', 'Rot-Weiss-Rot waagrecht'],
      ['Ungarn', 'Rot-Weiss-Grün waagrecht'],
      ['Bulgarien', 'Weiss-Grün-Rot waagrecht'],
      ['Luxemburg', 'Rot-Weiss-Hellblau waagrecht'],
    ], 'Gelb-Grün-Rot waagrecht'),
    m(4, 'Wie sieht die Flagge des Landes aus?', [
      ['Polen', 'Weiss oben, Rot unten'],
      ['Ukraine', 'Blau oben, Gelb unten'],
      ['Indonesien', 'Rot oben, Weiss unten'],
      ['Estland', 'Blau-Schwarz-Weiss waagrecht'],
    ], 'Weiss oben, Blau unten'),
    m(5, 'Wie sieht die Flagge des Landes aus?', [
      ['Kanada', 'Rotes Ahornblatt'],
      ['Südkorea', 'Rot-blaues Yin-Yang auf Weiss'],
      ['Brasilien', 'Gelber Rhombus auf Grün'],
      ['Bangladesch', 'Roter Kreis auf Grün'],
    ], 'Roter Kreis auf Weiss'),
    m(6, 'Was ist auf der Flagge des Landes zu sehen?', [
      ['Nepal', 'Nicht rechteckig'],
      ['Mexiko', 'Adler mit Schlange auf Kaktus'],
      ['Libanon', 'Zeder auf weissem Streifen'],
      ['Zypern', 'Umriss der eigenen Insel'],
    ], 'Roter Drache'),
    m(7, 'Welches Symbol steht auf der Flagge?', [
      ['Bhutan', 'Drache'],
      ['Sri Lanka', 'Löwe mit Schwert'],
      ['Kambodscha', 'Tempel Angkor Wat'],
      ['Albanien', 'Schwarzer Doppeladler'],
    ], 'Grüne Zeder'),
    m(8, 'Welches Land hat diese Flagge?', [
      ['50 Sterne und 13 Streifen', 'USA'],
      ['Überlagerte Kreuze auf Blau', 'Grossbritannien'],
      ['Ein gelber Stern auf Rot', 'Vietnam'],
      ['Ein grosser, vier kleine Sterne', 'China'],
    ], 'Nordkorea'),
    m(9, 'Welche Flagge gehört zu welchem Land?', [
      ['Safran-Weiss-Grün waagrecht, Rad', 'Indien'],
      ['Grün-Weiss-Rot senkrecht, Adler', 'Mexiko'],
      ['Roter Drache auf Weiss-Grün', 'Wales'],
      ['Weisses Diagonalkreuz auf Blau', 'Schottland'],
    ], 'Irland'),
    m(10, 'Welches nordeuropäische Land hat diese Flagge?', [
      ['Gelbes Kreuz auf Blau', 'Schweden'],
      ['Blaues Kreuz auf Weiss', 'Finnland'],
      ['Blau-weisses Kreuz auf Rot', 'Norwegen'],
      ['Rot-weisses Kreuz auf Blau', 'Island'],
    ], 'Estland'),
    m(11, 'Flaggen in Südamerika: Welche gehört zu welchem Land?', [
      ['Argentinien', 'Hellblau-Weiss-Hellblau, Sonne'],
      ['Kolumbien', 'Gelb-Blau-Rot waagrecht'],
      ['Chile', 'Weisser Stern im blauen Eck'],
      ['Peru', 'Rot-Weiss-Rot senkrecht'],
    ], 'Rot-Gelb-Grün waagrecht'),
    m(12, 'Flaggen in Afrika: Welche gehört zu welchem Land?', [
      ['Südafrika', 'Y-förmiges Band, sechs Farben'],
      ['Ägypten', 'Rot-Weiss-Schwarz, goldener Adler'],
      ['Nigeria', 'Grün-Weiss-Grün senkrecht'],
      ['Ghana', 'Rot-Gelb-Grün, schwarzer Stern'],
    ], 'Grün-Gelb-Rot senkrecht'),
    m(13, 'Flaggen in Asien: Welche gehört zu welchem Land?', [
      ['Südkorea', 'Yin-Yang auf Weiss'],
      ['Bangladesch', 'Roter Kreis auf Grün'],
      ['Nepal', 'Zwei übereinanderliegende Dreiecke'],
      ['Saudi-Arabien', 'Schwert und Schrift auf Grün'],
    ], 'Roter Kreis auf Weiss'),
    m(14, 'Flaggen in Südeuropa: Welche gehört zu welchem Land?', [
      ['Spanien', 'Rot-Gelb-Rot mit Wappen'],
      ['Portugal', 'Grün und Rot mit Wappen'],
      ['Albanien', 'Schwarzer Doppeladler auf Rot'],
      ['Malta', 'Weiss-Rot, Kreuz im weissen Feld'],
    ], 'Schwarz-Gelb-Rot senkrecht'),
    m(15, 'Welches Land hat diese Flagge?', [
      ['Blaue Streifen, rotes Dreieck, Stern', 'Kuba'],
      ['Davidstern zwischen blauen Streifen', 'Israel'],
      ['Blau-weisse Streifen, Kreuz im Eck', 'Griechenland'],
      ['Gelbes Diagonalkreuz, Grün und Schwarz', 'Jamaika'],
    ], 'Panama'),
    m(16, 'Welches Land hat diese Flagge?', [
      ['Rot-Gelb-Rot mit Wappen', 'Spanien'],
      ['Grün und Rot mit Wappen', 'Portugal'],
      ['Gelb-Blau-Rot waagrecht', 'Kolumbien'],
      ['Weiss-Rot, Kreuz im weissen Feld', 'Malta'],
    ], 'Slowenien'),
    m(17, 'Welches Symbol ist auf der Flagge?', [
      ['Kanada', 'Ahornblatt'],
      ['Libanon', 'Zeder'],
      ['Sri Lanka', 'Löwe'],
      ['Bhutan', 'Drache'],
    ], 'Adler'),
    m(18, 'Wie viele Sterne hat die Flagge?', [
      ['Kuba', '1 Stern'],
      ['Neuseeland', '4 Sterne'],
      ['China', '5 Sterne'],
      ['USA', '50 Sterne'],
    ], '10 Sterne'),
    m(19, 'Wie sieht die Flagge des Landes aus?', [
      ['Indien', 'Safran-Weiss-Grün, blaues Rad'],
      ['Japan', 'Roter Kreis auf Weiss'],
      ['Türkei', 'Halbmond und Stern auf Rot'],
      ['Vietnam', 'Gelber Stern auf Rot'],
    ], 'Roter Kreis auf Grün'),
    m(20, 'Flaggen in Nord- und Mittelamerika: Welche gehört zu welchem Land?', [
      ['Kuba', 'Rotes Dreieck, weisser Stern'],
      ['Jamaika', 'Gelbes Diagonalkreuz auf Grün-Schwarz'],
      ['Mexiko', 'Grün-Weiss-Rot mit Adler'],
      ['Kanada', 'Rotes Ahornblatt'],
    ], 'Blau-Weiss-Rot senkrecht'),
    m(21, 'Wie sieht die Flagge des Landes aus?', [
      ['Australien', 'Union Jack und Sterne auf Blau'],
      ['Wales', 'Roter Drache auf Weiss-Grün'],
      ['Schottland', 'Weisses Diagonalkreuz auf Blau'],
      ['Kasachstan', 'Sonne und Adler auf Himmelblau'],
    ], 'Rotes Kreuz auf Weiss'),
    m(22, 'Flaggen der Nachbarn der Schweiz: Welche gehört zu welchem Land?', [
      ['Schwarz-Rot-Gold waagrecht', 'Deutschland'],
      ['Blau-Weiss-Rot senkrecht', 'Frankreich'],
      ['Grün-Weiss-Rot senkrecht', 'Italien'],
      ['Rot-Weiss-Rot waagrecht', 'Österreich'],
    ], 'Liechtenstein'),
    m(23, 'Flaggen im Baltikum und Umgebung: Welche gehört zu welchem Land?', [
      ['Estland', 'Blau-Schwarz-Weiss waagrecht'],
      ['Litauen', 'Gelb-Grün-Rot waagrecht'],
      ['Lettland', 'Dunkelrot mit weissem Streifen'],
      ['Polen', 'Weiss oben, Rot unten'],
    ], 'Weiss-Blau-Rot waagrecht'),
    m(24, 'Welches afrikanische Land hat diese Flagge?', [
      ['Schwarz-Rot-Grün, Schild, Speere', 'Kenia'],
      ['Y-förmiges Band, sechs Farben', 'Südafrika'],
      ['Rot mit grünem Pentagramm', 'Marokko'],
      ['Rot-Weiss-Schwarz, goldener Adler', 'Ägypten'],
    ], 'Tunesien'),
    m(25, 'Wie sieht die Flagge des Landes aus?', [
      ['Portugal', 'Grün und Rot mit Wappen'],
      ['Irland', 'Grün-Weiss-Orange senkrecht'],
      ['Belgien', 'Schwarz-Gelb-Rot senkrecht'],
      ['Frankreich', 'Blau-Weiss-Rot senkrecht'],
    ], 'Blau-Gelb-Rot senkrecht'),
    m(26, 'Welches Land hat diese Flagge?', [
      ['Rot oben, Weiss unten', 'Indonesien'],
      ['Weiss oben, Rot unten', 'Polen'],
      ['Blau oben, Gelb unten', 'Ukraine'],
      ['Rot-Weiss-Rot waagrecht', 'Österreich'],
    ], 'Litauen'),
    m(27, 'Welches Land hat diese Flagge?', [
      ['Roter Kreis auf Weiss', 'Japan'],
      ['Gelber Stern auf Rot', 'Vietnam'],
      ['Roter Kreis auf Grün', 'Bangladesch'],
      ['Yin-Yang auf Weiss', 'Südkorea'],
    ], 'Taiwan'),
    m(28, 'Flaggen in Südamerika: Welche gehört zu welchem Land?', [
      ['Brasilien', 'Gelber Rhombus auf Grün'],
      ['Argentinien', 'Hellblau-Weiss-Hellblau, Sonne'],
      ['Chile', 'Weisser Stern im blauen Eck'],
      ['Kolumbien', 'Gelb-Blau-Rot waagrecht'],
    ], 'Rot-Weiss-Rot senkrecht'),
    m(29, 'Flaggen im Mittelmeerraum: Welche gehört zu welchem Land?', [
      ['Griechenland', 'Blau-weisse Streifen, Kreuz im Eck'],
      ['Israel', 'Davidstern zwischen blauen Streifen'],
      ['Zypern', 'Insel mit Olivenzweigen'],
      ['Libanon', 'Zeder auf weissem Streifen'],
    ], 'Halbmond und Stern auf Rot'),
    m(30, 'Welches Land hat diese Flagge?', [
      ['Schwert und Schrift auf Grün', 'Saudi-Arabien'],
      ['Drache auf Gelb-Orange', 'Bhutan'],
      ['Löwe mit Schwert auf Dunkelrot', 'Sri Lanka'],
      ['Tempel auf rotem Grund', 'Kambodscha'],
    ], 'Mongolei'),
  ],
  order: [],
  place: [],
}

export default category
