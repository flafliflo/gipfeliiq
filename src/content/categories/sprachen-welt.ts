import type { Category, MatchQuestion, OrderQuestion } from '../types'

type P = [string, string]
const m = (n: number, prompt: string, pairs: P[], decoy: string): MatchQuestion => ({
  id: `sprachen-welt-m${n}`,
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
  id: `sprachen-welt-o${n}`,
  prompt,
  lowLabel,
  highLabel,
  unit,
  items: items.map(([label, value]) => ({ label, value })),
})

const LAND = 'Welche Amtssprache hat das Land?'
const DANKE = 'In welcher Sprache sagt man so «Danke»?'
const HALLO = 'In welcher Sprache sagt man so «Hallo»?'
const FAM = 'Zu welcher Sprachfamilie gehört die Sprache?'

const category: Category = {
  id: 'sprachen-welt',
  name: 'Sprachen der Welt',
  group: 'Sprache',
  scope: 'welt',
  icon: 'Globe',
  match: [
    m(1, LAND, [['Brasilien', 'Portugiesisch'], ['Argentinien', 'Spanisch'], ['Ägypten', 'Arabisch'], ['Ungarn', 'Ungarisch']], 'Französisch'),
    m(2, LAND, [['Iran', 'Persisch'], ['Türkei', 'Türkisch'], ['Polen', 'Polnisch'], ['Russland', 'Russisch']], 'Arabisch'),
    m(3, LAND, [['Kolumbien', 'Spanisch'], ['Angola', 'Portugiesisch'], ['Senegal', 'Französisch'], ['Indonesien', 'Indonesisch']], 'Niederländisch'),
    m(4, LAND, [['Niederlande', 'Niederländisch'], ['Schweden', 'Schwedisch'], ['Griechenland', 'Griechisch'], ['Tschechien', 'Tschechisch']], 'Dänisch'),
    m(5, LAND, [['Vietnam', 'Vietnamesisch'], ['Thailand', 'Thailändisch'], ['Südkorea', 'Koreanisch'], ['Israel', 'Hebräisch']], 'Mandarin'),
    m(6, DANKE, [['Gracias', 'Spanisch'], ['Obrigado', 'Portugiesisch'], ['Grazie', 'Italienisch'], ['Merci', 'Französisch']], 'Englisch'),
    m(7, DANKE, [['Tak', 'Dänisch'], ['Tack', 'Schwedisch'], ['Dank je', 'Niederländisch'], ['Spasibo', 'Russisch']], 'Polnisch'),
    m(8, DANKE, [['Arigatō', 'Japanisch'], ['Xièxie', 'Chinesisch'], ['Teşekkürler', 'Türkisch'], ['Shukran', 'Arabisch']], 'Koreanisch'),
    m(9, DANKE, [['Kiitos', 'Finnisch'], ['Köszönöm', 'Ungarisch'], ['Efcharistó', 'Griechisch'], ['Dziękuję', 'Polnisch']], 'Estnisch'),
    m(10, HALLO, [['Hola', 'Spanisch'], ['Ciao', 'Italienisch'], ['Hej', 'Schwedisch'], ['Olá', 'Portugiesisch']], 'Niederländisch'),
    m(11, HALLO, [['Konnichiwa', 'Japanisch'], ['Namaste', 'Hindi'], ['Merhaba', 'Türkisch'], ['Shalom', 'Hebräisch']], 'Koreanisch'),
    m(12, 'In welcher Sprache sagt man so «Prost»?', [['Salud', 'Spanisch'], ['Na zdrowie', 'Polnisch'], ['Kanpai', 'Japanisch'], ['Santé', 'Französisch']], 'Italienisch'),
    m(13, 'Welche Schrift gehört zu welcher Sprache?', [['Kyrillisch', 'Russisch'], ['Hangul', 'Koreanisch'], ['Devanagari', 'Hindi'], ['Hiragana', 'Japanisch']], 'Thailändisch'),
    m(14, FAM, [['Spanisch', 'romanisch'], ['Polnisch', 'slawisch'], ['Schwedisch', 'germanisch'], ['Ungarisch', 'finno-ugrisch']], 'keltisch'),
    m(15, FAM, [['Italienisch', 'romanisch'], ['Russisch', 'slawisch'], ['Niederländisch', 'germanisch'], ['Finnisch', 'finno-ugrisch']], 'semitisch'),
    m(16, FAM, [['Arabisch', 'semitisch'], ['Türkisch', 'turksprachig'], ['Baskisch', 'Sprachisolat'], ['Walisisch', 'keltisch']], 'slawisch'),
    m(17, 'Wo wird diese Regionalsprache gesprochen?', [['Walisisch', 'Wales'], ['Gälisch', 'Schottland'], ['Katalanisch', 'Katalonien'], ['Baskisch', 'Baskenland']], 'Bretagne'),
    m(18, LAND, [['Bulgarien', 'Bulgarisch'], ['Rumänien', 'Rumänisch'], ['Albanien', 'Albanisch'], ['Litauen', 'Litauisch']], 'Lettisch'),
    m(19, 'Wo wird die Sprache gesprochen?', [['Guaraní', 'Paraguay'], ['Maori', 'Neuseeland'], ['Zulu', 'Südafrika'], ['Amharisch', 'Äthiopien']], 'Chile'),
    m(20, 'Aus welcher Sprache stammt das deutsche Wort?', [['Tsunami', 'Japanisch'], ['Ski', 'Norwegisch'], ['Pizza', 'Italienisch'], ['Joghurt', 'Türkisch']], 'Spanisch'),
    m(21, 'Aus welcher Sprache stammt das deutsche Wort?', [['Algebra', 'Arabisch'], ['Tomate', 'Nahuatl'], ['Kajak', 'Inuit-Sprache'], ['Safari', 'Swahili']], 'Hindi'),
    m(22, 'In welcher Sprache sagt man so «Guten Morgen»?', [['Buenos días', 'Spanisch'], ['Bom dia', 'Portugiesisch'], ['Buongiorno', 'Italienisch'], ['Goedemorgen', 'Niederländisch']], 'Französisch'),
    m(23, 'In welcher Sprache sagt man so «Ich liebe dich»?', [['Te quiero', 'Spanisch'], ['Je t’aime', 'Französisch'], ['Ti amo', 'Italienisch'], ['Jag älskar dig', 'Schwedisch']], 'Portugiesisch'),
    m(24, 'Auf welchem Kontinent wird die Sprache gesprochen?', [['Swahili', 'Afrika'], ['Quechua', 'Südamerika'], ['Hindi', 'Asien'], ['Maori', 'Ozeanien']], 'Europa'),
    m(25, 'Welche Schrift gehört zu welcher Sprache?', [['Griechisches Alphabet', 'Griechisch'], ['Hebräische Schrift', 'Hebräisch'], ['Hangul', 'Koreanisch'], ['Kyrillisch', 'Russisch']], 'Italienisch'),
  ],
  order: [
    o(1, 'Ordne die Sprachen nach der Zahl ihrer Muttersprachler.', 'weniger', 'mehr', 'Mio. (ca.)', [
      ['Japanisch', 125],
      ['Portugiesisch', 230],
      ['Englisch', 380],
      ['Spanisch', 480],
      ['Mandarin', 920],
    ]),
    o(2, 'Ordne die Sprachen nach der Zahl ihrer Muttersprachler.', 'weniger', 'mehr', 'Mio. (ca.)', [
      ['Schwedisch', 10],
      ['Niederländisch', 25],
      ['Italienisch', 65],
      ['Deutsch', 95],
      ['Japanisch', 125],
    ]),
    o(3, 'Ordne die Ereignisse nach dem Jahr.', 'früher', 'später', '', [
      ['Gutenberg-Bibel gedruckt (um)', 1455],
      ['Rosetta-Stein entdeckt', 1799],
      ['Esperanto vorgestellt', 1887],
      ['Rätoromanisch wird Landessprache', 1938],
      ['Rätoromanisch wird Teilamtssprache', 1996],
    ]),
    o(4, 'Ordne die Alphabete nach der Zahl ihrer Buchstaben.', 'weniger', 'mehr', 'Buchstaben', [
      ['Hawaiianisch', 13],
      ['Hebräisch', 22],
      ['Griechisch', 24],
      ['Russisch', 33],
      ['Armenisch', 38],
    ]),
    o(5, 'Ordne die japanischen Zahlwörter nach ihrem Wert.', 'kleiner', 'grösser', '', [
      ['ichi', 1],
      ['ni', 2],
      ['go', 5],
      ['nana', 7],
      ['kyū', 9],
    ]),
  ],
  place: [],
}

export default category
