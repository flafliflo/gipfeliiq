import type { Category, MatchQuestion, OrderQuestion } from '../types'

const ID = 'waehrungen-welt'

function m(n: number, prompt: string, pairs: [string, string][], decoy: string): MatchQuestion {
  return {
    id: `${ID}-m${n}`,
    prompt,
    pairs: pairs.map(([target, answer]) => ({ target, answer })),
    decoy,
  }
}

function o(
  n: number,
  prompt: string,
  lowLabel: string,
  highLabel: string,
  items: [string, number][],
): OrderQuestion {
  return {
    id: `${ID}-o${n}`,
    prompt,
    lowLabel,
    highLabel,
    unit: '',
    items: items.map(([label, value]) => ({ label, value })),
  }
}

const category: Category = {
  id: ID,
  name: 'Währungen der Welt',
  group: 'Welt',
  scope: 'welt',
  icon: 'Coins',
  match: [
    m(1, 'Welche Währung gehört zu welchem Land?', [
      ['Schweiz', 'Franken'],
      ['Japan', 'Yen'],
      ['Indien', 'Rupie'],
      ['Südafrika', 'Rand'],
    ], 'Won'),
    m(2, 'Welche Währung gehört zu welchem Land?', [
      ['USA', 'US-Dollar'],
      ['Grossbritannien', 'Pfund Sterling'],
      ['Russland', 'Rubel'],
      ['Türkei', 'Lira'],
    ], 'Peso'),
    m(3, 'Welche Währung gehört zu welchem Land?', [
      ['Polen', 'Zloty'],
      ['Ungarn', 'Forint'],
      ['Tschechien', 'Tschechische Krone'],
      ['Thailand', 'Baht'],
    ], 'Leu'),
    m(4, 'Welche Währung gehört zu welchem Land?', [
      ['Brasilien', 'Real'],
      ['Mexiko', 'Mexikanischer Peso'],
      ['Südkorea', 'Won'],
      ['Israel', 'Schekel'],
    ], 'Rupiah'),
    m(5, 'Welche Währung gehört zu welchem nordischen Land?', [
      ['Schweden', 'Schwedische Krone'],
      ['Norwegen', 'Norwegische Krone'],
      ['Dänemark', 'Dänische Krone'],
      ['Island', 'Isländische Krone'],
    ], 'Euro'),
    m(6, 'Welche Dollar-Währung gehört zu welchem Land?', [
      ['Kanada', 'Kanadischer Dollar'],
      ['Australien', 'Australischer Dollar'],
      ['Neuseeland', 'Neuseeland-Dollar'],
      ['Singapur', 'Singapur-Dollar'],
    ], 'Hongkong-Dollar'),
    m(7, 'Welche Währung gehört zu welchem asiatischen Land?', [
      ['China', 'Renminbi'],
      ['Indonesien', 'Rupiah'],
      ['Vietnam', 'Dong'],
      ['Malaysia', 'Ringgit'],
    ], 'Baht'),
    m(8, 'Welche Währung gehört zu welchem Land?', [
      ['Saudi-Arabien', 'Riyal'],
      ['Vereinigte Arabische Emirate', 'Dirham'],
      ['Ägypten', 'Ägyptisches Pfund'],
      ['Nigeria', 'Naira'],
    ], 'Dinar'),
    m(9, 'Nur eines dieser Länder zahlt mit Euro. Wer hat welche Währung?', [
      ['Deutschland', 'Euro'],
      ['Schweiz', 'Franken'],
      ['Grossbritannien', 'Pfund Sterling'],
      ['Schweden', 'Schwedische Krone'],
    ], 'US-Dollar'),
    m(10, 'Nur eines dieser Länder zahlt mit Euro. Wer hat welche Währung?', [
      ['Österreich', 'Euro'],
      ['Norwegen', 'Norwegische Krone'],
      ['Tschechien', 'Tschechische Krone'],
      ['Rumänien', 'Leu'],
    ], 'Franken'),
    m(11, 'Welche Währung wird in diesem Land verwendet?', [
      ['Irland', 'Euro'],
      ['Island', 'Isländische Krone'],
      ['Rumänien', 'Rumänischer Leu'],
      ['Liechtenstein', 'Schweizer Franken'],
    ], 'Pfund Sterling'),
    m(12, 'Welche Währung wird in diesem Land verwendet?', [
      ['Monaco', 'Euro'],
      ['Norwegen', 'Norwegische Krone'],
      ['Liechtenstein', 'Schweizer Franken'],
      ['Ungarn', 'Forint'],
    ], 'Dollar'),
    m(13, 'Welche Währung wird dort tatsächlich bezahlt?', [
      ['Ecuador', 'US-Dollar'],
      ['Monaco', 'Euro'],
      ['Grönland', 'Dänische Krone'],
      ['Schweiz', 'Franken'],
    ], 'Pfund'),
    m(14, 'In welchem Land wird die Währung verwendet?', [
      ['Yen', 'Japan'],
      ['Zloty', 'Polen'],
      ['Forint', 'Ungarn'],
      ['Real', 'Brasilien'],
    ], 'Mexiko'),
    m(15, 'In welchem Land wird die Währung verwendet?', [
      ['Baht', 'Thailand'],
      ['Rand', 'Südafrika'],
      ['Rupiah', 'Indonesien'],
      ['Naira', 'Nigeria'],
    ], 'Kenia'),
    m(16, 'In welchem Land wird die Währung verwendet?', [
      ['Schekel', 'Israel'],
      ['Dong', 'Vietnam'],
      ['Ringgit', 'Malaysia'],
      ['Hrywnja', 'Ukraine'],
    ], 'Philippinen'),
    m(17, 'Welches Währungssymbol gehört zu welcher Währung?', [
      ['Euro', '€'],
      ['Pfund Sterling', '£'],
      ['Indische Rupie', '₹'],
      ['Russischer Rubel', '₽'],
    ], '₩'),
    m(18, 'Welches Währungssymbol gehört zu welcher Währung?', [
      ['US-Dollar', '$'],
      ['Japanischer Yen', '¥'],
      ['Südkoreanischer Won', '₩'],
      ['Israelischer Schekel', '₪'],
    ], '฿'),
    m(19, 'Welches Währungssymbol gehört zu welcher Währung?', [
      ['Thailändischer Baht', '฿'],
      ['Vietnamesischer Dong', '₫'],
      ['Türkische Lira', '₺'],
      ['Ukrainische Hrywnja', '₴'],
    ], '₱'),
    m(20, 'Welcher Währungscode gehört zu welcher Währung?', [
      ['Schweizer Franken', 'CHF'],
      ['Britisches Pfund', 'GBP'],
      ['Japanischer Yen', 'JPY'],
      ['Australischer Dollar', 'AUD'],
    ], 'CAD'),
    m(21, 'Welcher Währungscode gehört zu welcher Währung?', [
      ['Euro', 'EUR'],
      ['US-Dollar', 'USD'],
      ['Schwedische Krone', 'SEK'],
      ['Südafrikanischer Rand', 'ZAR'],
    ], 'NOK'),
    m(22, 'Welcher Währungscode gehört zu welcher Währung?', [
      ['Indische Rupie', 'INR'],
      ['Chinesischer Renminbi', 'CNY'],
      ['Brasilianischer Real', 'BRL'],
      ['Mexikanischer Peso', 'MXN'],
    ], 'KRW'),
    m(23, 'Wie heisst die Untereinheit der Währung?', [
      ['Schweizer Franken', 'Rappen'],
      ['Pfund Sterling', 'Penny'],
      ['Russischer Rubel', 'Kopeke'],
      ['Indische Rupie', 'Paisa'],
    ], 'Cent'),
    m(24, 'Wie heisst die Untereinheit der Währung?', [
      ['Euro', 'Cent'],
      ['Schwedische Krone', 'Öre'],
      ['Polnischer Zloty', 'Grosz'],
      ['Thailändischer Baht', 'Satang'],
    ], 'Rappen'),
    m(25, 'Welche Währung gehört zu welchem Land?', [
      ['Kenia', 'Schilling'],
      ['Marokko', 'Dirham'],
      ['Ukraine', 'Hrywnja'],
      ['Peru', 'Sol'],
    ], 'Dinar'),
    m(26, 'Welche Zentralbank hat ihren Sitz in welcher Stadt?', [
      ['Europäische Zentralbank', 'Frankfurt am Main'],
      ['Bank of England', 'London'],
      ['Bank of Japan', 'Tokio'],
      ['Federal Reserve (Board)', 'Washington, D.C.'],
    ], 'Brüssel'),
    m(27, 'Auf welchem Kontinent liegt das Land mit dieser Währung?', [
      ['Yen', 'Asien'],
      ['Real', 'Südamerika'],
      ['Rand', 'Afrika'],
      ['Zloty', 'Europa'],
    ], 'Ozeanien'),
    m(28, 'Auf welchem Kontinent liegt das Land mit dieser Währung?', [
      ['Baht', 'Asien'],
      ['Forint', 'Europa'],
      ['Naira', 'Afrika'],
      ['Mexikanischer Peso', 'Nordamerika'],
    ], 'Südamerika'),
  ],
  order: [
    o(1, 'Ordne die Länder nach der Einführung des Euro.', 'früher', 'später', [
      ['Griechenland', 2001],
      ['Slowenien', 2007],
      ['Estland', 2011],
      ['Litauen', 2015],
      ['Kroatien', 2023],
    ]),
    o(2, 'Ordne die Währungen nach ihrer Einführung.', 'früher', 'später', [
      ['US-Dollar', 1792],
      ['Schweizer Franken', 1850],
      ['Japanischer Yen', 1871],
      ['Deutsche Mark', 1948],
      ['Euro-Bargeld', 2002],
    ]),
  ],
  place: [],
}

export default category
