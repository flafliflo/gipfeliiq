import type { Category, MatchQuestion, OrderQuestion } from '../types'

const m = (n: number, prompt: string, pairs: [string, string][], decoy: string): MatchQuestion => ({
  id: `braeuche-feste-m${n}`,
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
  id: `braeuche-feste-o${n}`,
  prompt,
  lowLabel,
  highLabel,
  unit,
  items: items.map(([label, value]) => ({ label, value })),
})

const category: Category = {
  id: 'braeuche-feste',
  name: 'Bräuche & Feste',
  group: 'Kultur',
  scope: 'schweiz',
  icon: 'Tent',
  match: [
    m(1, 'Wo wird der Brauch gefeiert?', [
      ['Sechseläuten', 'Zürich'],
      ['Escalade', 'Genf'],
      ['Zibelemärit', 'Bern'],
      ['Chalandamarz', 'Graubünden'],
    ], 'Basel'),
    m(2, 'Wo findet das Fest statt?', [
      ['Fête des Vignerons', 'Vevey'],
      ['Gansabhauet', 'Sursee'],
      ['Tschäggättä', 'Lötschental'],
      ['Silvesterchläuse', 'Appenzell Ausserrhoden'],
    ], 'Montreux'),
    m(3, 'In welchem Ort wird der Brauch gepflegt?', [
      ['Klausjagen', 'Küssnacht'],
      ['Räbechilbi', 'Richterswil'],
      ['Knabenschiessen', 'Zürich'],
      ['Vogel Gryff', 'Basel'],
    ], 'Luzern'),
    m(4, 'In welchem Monat findet das Fest statt?', [
      ['Sechseläuten', 'April'],
      ['Zibelemärit', 'November'],
      ['Escalade', 'Dezember'],
      ['Chalandamarz', 'März'],
    ], 'Juli'),
    m(5, 'In welchem Monat wird gefeiert?', [
      ['Bundesfeier', 'August'],
      ['Knabenschiessen', 'September'],
      ['Chalandamarz', 'März'],
      ['Samichlaus', 'Dezember'],
    ], 'Mai'),
    m(6, 'Was passiert an diesem Brauch?', [
      ['Sechseläuten', 'Der Böögg wird verbrannt'],
      ['Chalandamarz', 'Kinder vertreiben den Winter'],
      ['Escalade', 'Erinnerung an einen Angriff 1602'],
      ['Zibelemärit', 'Zwiebelmarkt'],
    ], 'Kuhkampf'),
    m(7, 'Was gehört zu welchem Brauch?', [
      ['Böögg', 'Sechseläuten'],
      ['Marmite', 'Escalade'],
      ['Zwiebelzöpfe', 'Zibelemärit'],
      ['Laternen', 'Morgestraich'],
    ], 'Chalandamarz'),
    m(8, 'Wo findet der Anlass statt?', [
      ['Unspunnenfest', 'Interlaken'],
      ['Näfelser Fahrt', 'Näfels'],
      ['Sempacher Schlachtjahrzeit', 'Sempach'],
      ['Gansabhauet', 'Sursee'],
    ], 'Morgarten'),
    m(9, 'Welcher Fasnachtsbegriff gehört zu welcher Stadt?', [
      ['Luzern', 'Fritschi'],
      ['Solothurn', 'Honolulu'],
      ['Bellinzona', 'Rabadan'],
      ['Basel', 'Waggis'],
    ], 'Böögg'),
    m(10, 'Welcher Brauch gehört zu welcher Region?', [
      ['Appenzell', 'Silvesterchläuse'],
      ['Wallis', 'Kuhkämpfe'],
      ['Schwyz', 'Klausjagen'],
      ['Waadt', 'Fête des Vignerons'],
    ], 'Räbechilbi'),
    m(11, 'Woran erinnert oder was feiert der Anlass?', [
      ['Escalade', 'Abwehr eines Angriffs aus Savoyen'],
      ['Bundesfeier', 'Bundesbrief von 1291'],
      ['Sempacher Schlachtjahrzeit', 'Schlacht bei Sempach'],
      ['Sechseläuten', 'Frühlingsfest der Zünfte'],
    ], 'Schlacht bei Morgarten'),
    m(12, 'Was bedeutet der Begriff?', [
      ['Schmutzli', 'Begleiter des Samichlaus'],
      ['Schnitzelbank', 'Satirische Verse zur Fasnacht'],
      ['Guggenmusik', 'Blechmusik an der Fasnacht'],
      ['Räbeliechtli', 'Ausgehöhlte Rübe mit Kerze'],
    ], 'Alphorngruppe'),
    m(13, 'In welchem Kanton findet der Brauch statt?', [
      ['Rabadan', 'Tessin'],
      ['Escalade', 'Genf'],
      ['Kuhkämpfe', 'Wallis'],
      ['Chalandamarz', 'Graubünden'],
    ], 'Neuenburg'),
    m(14, 'Auf welches Datum fällt der Feiertag?', [
      ['Berchtoldstag', '2. Januar'],
      ['Dreikönigstag', '6. Januar'],
      ['Bundesfeier', '1. August'],
      ['Samichlaus', '6. Dezember'],
    ], '24. Dezember'),
    m(15, 'Welches Datum gehört zu welchem Tag?', [
      ['Allerheiligen', '1. November'],
      ['Maria Himmelfahrt', '15. August'],
      ['Chalandamarz', '1. März'],
      ['Weihnachten', '25. Dezember'],
    ], '1. Mai'),
    m(16, 'Welches Tier oder welche Figur gehört zum Brauch?', [
      ['Vogel Gryff', 'Greif'],
      ['Samichlaus', 'Schmutzli'],
      ['Gansabhauet', 'Gans'],
      ['Kuhkämpfe', 'Eringerkuh'],
    ], 'Murmeltier'),
    m(17, 'Welcher Klang gehört zum Brauch?', [
      ['Morgestraich', 'Piccolo und Trommel'],
      ['Chalandamarz', 'Kuhglocken'],
      ['Silvesterchläuse', 'Zäuerli (Naturjodel)'],
      ['Luzerner Fasnacht', 'Guggenmusik'],
    ], 'Dudelsack'),
    m(18, 'In welcher Region ist die Figur zuhause?', [
      ['Waggis', 'Basel'],
      ['Tschäggättä', 'Lötschental'],
      ['Fritschi', 'Luzern'],
      ['Böögg', 'Zürich'],
    ], 'Chur'),
    m(19, 'Welcher Ort ist für welches Fest bekannt?', [
      ['Urnäsch', 'Silvesterchläuse'],
      ['Küssnacht', 'Klausjagen'],
      ['Richterswil', 'Räbechilbi'],
      ['Vevey', 'Fête des Vignerons'],
    ], 'Sechseläuten'),
    m(20, 'Was bedeutet der kirchliche Feiertag?', [
      ['Auffahrt', 'Christi Himmelfahrt'],
      ['Pfingsten', 'Aussendung des Heiligen Geistes'],
      ['Fronleichnam', 'Fest des Leibes Christi'],
      ['Aschermittwoch', 'Beginn der Fastenzeit'],
    ], 'Erntedank'),
    m(21, 'Auf welchen Wochentag fällt der Feiertag?', [
      ['Auffahrt', 'Donnerstag'],
      ['Karfreitag', 'Freitag'],
      ['Ostersonntag', 'Sonntag'],
      ['Pfingstmontag', 'Montag'],
    ], 'Mittwoch'),
    m(22, 'Was bedeutet der Begriff?', [
      ['Chilbi', 'Kirchweihfest mit Jahrmarkt'],
      ['Landsgemeinde', 'Abstimmung unter freiem Himmel'],
      ['Zunft', 'Mittelalterlicher Berufsverband'],
      ['Schwingfest', 'Ringkampf auf Sägemehl'],
    ], 'Wettkampf mit Nouss und Schläger'),
    m(23, 'Was gehört zur Basler Fasnacht?', [
      ['Morgestraich', 'Beginn um 4 Uhr morgens'],
      ['Cortège', 'Grosser Umzug'],
      ['Larve', 'Maske'],
      ['Schnitzelbank', 'Spottverse im Vortrag'],
    ], 'Böögg-Verbrennung'),
    m(24, 'Wie heisst der Begriff auf Deutsch?', [
      ['Désalpe', 'Alpabzug'],
      ['Vendanges', 'Weinlese'],
      ['Combat de reines', 'Kuhkampf'],
      ['Fête des Vignerons', 'Winzerfest'],
    ], 'Fasnacht'),
    m(25, 'Welche Tradition gehört zu welchem Gegenstand?', [
      ['Nouss', 'Hornussen'],
      ['Sägemehl', 'Schwingen'],
      ['Unspunnenstein', 'Steinstossen'],
      ['Fahne', 'Fahnenschwingen'],
    ], 'Curling'),
    m(26, 'In welchem Monat findet der Anlass statt?', [
      ['Zibelemärit', 'November'],
      ['Bundesfeier', 'August'],
      ['Bettag', 'September'],
      ['Sechseläuten', 'April'],
    ], 'Juni'),
    m(27, 'In welchem Kanton findet der Brauch statt?', [
      ['Gansabhauet', 'Luzern'],
      ['Fête des Vignerons', 'Waadt'],
      ['Kuhkämpfe', 'Wallis'],
      ['Silvesterchläuse', 'Appenzell Ausserrhoden'],
    ], 'Thurgau'),
  ],
  order: [
    o(1, 'Ordne die Feste nach ihrem Datum im Kalenderjahr.', 'früher im Jahr', 'später im Jahr', 'Tag im Jahr', [
      ['Neujahr', 1],
      ['Chalandamarz', 60],
      ['Bundesfeier', 213],
      ['Samichlaus', 340],
      ['Weihnachten', 359],
    ]),
    o(2, 'Ordne die Feiertage nach ihrem festen Datum im Kalenderjahr.', 'früher im Jahr', 'später im Jahr', 'Tag im Jahr', [
      ['Dreikönigstag', 6],
      ['Chalandamarz', 60],
      ['Bundesfeier', 213],
      ['Allerheiligen', 305],
      ['Silvester', 365],
    ]),
    o(3, 'Ordne die Ereignisse hinter den Festen nach ihrem Jahr.', 'früher', 'später', '', [
      ['Bundesbrief', 1291],
      ['Schlacht bei Sempach', 1386],
      ['Angriff der Escalade', 1602],
      ['Erste Bundesfeier', 1891],
      ['Bundesfeiertag per Abstimmung', 1993],
    ]),
  ],
  place: [],
}

export default category
