import type { Category, MatchQuestion } from '../types'

type P = [string, string]
const m = (n: number, prompt: string, pairs: P[], decoy: string): MatchQuestion => ({
  id: `helvetismen-m${n}`,
  prompt,
  pairs: pairs.map(([target, answer]) => ({ target, answer })),
  decoy,
})

const DE = 'Wie sagt man das in Deutschland?'
const CH = 'Wie sagt man das in der Schweiz?'

const category: Category = {
  id: 'helvetismen',
  name: 'Helvetismen',
  group: 'Sprache',
  scope: 'schweiz',
  icon: 'Flag',
  match: [
    m(1, DE, [['Trottoir', 'Gehsteig'], ['parkieren', 'parken'], ['Estrich', 'Dachboden'], ['Billett', 'Fahrkarte']], 'Keller'),
    m(2, DE, [['Velo', 'Fahrrad'], ['Perron', 'Bahnsteig'], ['Kondukteur', 'Zugbegleiter'], ['Pneu', 'Reifen']], 'Fahrkartenautomat'),
    m(3, DE, [['Glace', 'Eis'], ['Peperoni', 'Paprika'], ['Rüebli', 'Möhre'], ['Randen', 'Rote Bete']], 'Aubergine'),
    m(4, DE, [['Zucchetti', 'Zucchini'], ['Rahm', 'Sahne'], ['Poulet', 'Hähnchen'], ['Nüsslisalat', 'Feldsalat']], 'Spinat'),
    m(5, DE, [['Anlass', 'Veranstaltung'], ['Offerte', 'Angebot'], ['Matur', 'Abitur'], ['Natel', 'Handy']], 'Zeugnis'),
    m(6, DE, [['Abwart', 'Hausmeister'], ['Lavabo', 'Waschbecken'], ['Kehricht', 'Müll'], ['Führerausweis', 'Führerschein']], 'Briefkasten'),
    m(7, 'Welche Mahlzeit ist gemeint?', [['Znüni', 'Vormittagsimbiss'], ['Zvieri', 'Nachmittagsimbiss'], ['Znacht', 'Abendessen'], ['Zmorge', 'Frühstück']], 'Mitternachtsimbiss'),
    m(8, DE, [['Zivilstand', 'Familienstand'], ['zügeln', 'umziehen'], ['Duvet', 'Bettdecke'], ['Fauteuil', 'Sessel']], 'Kommode'),
    m(9, DE, [['Nastuch', 'Taschentuch'], ['Schulreise', 'Klassenausflug'], ['Spital', 'Krankenhaus'], ['Gipfeli', 'Hörnchen']], 'Pausenbrot'),
    m(10, DE, [['Anke', 'Butter'], ['Beige', 'Stapel'], ['Pult', 'Schreibtisch'], ['Rayon', 'Abteilung']], 'Theke'),
    m(11, DE, [['Trottoir', 'Gehsteig'], ['Perron', 'Bahnsteig'], ['Pneu', 'Reifen'], ['Billett', 'Fahrkarte']], 'Zebrastreifen'),
    m(12, 'Welcher Beruf ist gemeint?', [['Coiffeur', 'Friseur'], ['Kondukteur', 'Zugbegleiter'], ['Abwart', 'Hausmeister'], ['Spengler', 'Klempner']], 'Maurer'),
    m(13, DE, [['Peperoni', 'Paprika'], ['Glace', 'Eis'], ['Rüebli', 'Möhre'], ['Poulet', 'Hähnchen']], 'Kartoffel'),
    m(14, DE, [['Estrich', 'Dachboden'], ['Lavabo', 'Waschbecken'], ['Duvet', 'Bettdecke'], ['Fauteuil', 'Sessel']], 'Balkon'),
    m(15, DE, [['Natel', 'Handy'], ['Anlass', 'Veranstaltung'], ['Offerte', 'Angebot'], ['Zivilstand', 'Familienstand']], 'Formular'),
    m(16, DE, [['Znüni', 'Vormittagsimbiss'], ['Rahm', 'Sahne'], ['Randen', 'Rote Bete'], ['Anke', 'Butter']], 'Joghurt'),
    m(17, 'Was bedeutet das Zeitwort in Deutschland?', [['parkieren', 'parken'], ['zügeln', 'umziehen'], ['grillieren', 'grillen'], ['rüsten', 'Gemüse putzen']], 'kochen'),
    m(18, 'Wie sagt man das an einer Schule in Deutschland?', [['Matur', 'Abitur'], ['Schulreise', 'Klassenausflug'], ['Turnen', 'Sportunterricht'], ['Pult', 'Schulbank']], 'Pause'),
    m(19, DE, [['Spital', 'Krankenhaus'], ['Nastuch', 'Taschentuch'], ['Kehricht', 'Müll'], ['Beige', 'Stapel']], 'Verband'),
    m(20, DE, [['Trottoir', 'Gehsteig'], ['Estrich', 'Dachboden'], ['Perron', 'Bahnsteig'], ['Spital', 'Krankenhaus']], 'Hinterhof'),
    m(21, 'Welches Dokument ist gemeint?', [['Führerausweis', 'Führerschein'], ['Billett', 'Fahrkarte'], ['Offerte', 'Angebot'], ['Matur', 'Abitur']], 'Reisepass'),
    m(22, CH, [['Fahrrad', 'Velo'], ['Möhre', 'Rüebli'], ['Sahne', 'Rahm'], ['Fahrkarte', 'Billett']], 'Gipfeli'),
    m(23, CH, [['Reifen', 'Pneu'], ['Handy', 'Natel'], ['Friseur', 'Coiffeur'], ['Waschbecken', 'Lavabo']], 'Trottoir'),
    m(24, CH, [['Dachboden', 'Estrich'], ['Bahnsteig', 'Perron'], ['Hausmeister', 'Abwart'], ['Müll', 'Kehricht']], 'Spital'),
    m(25, CH, [['Zugbegleiter', 'Kondukteur'], ['Bettdecke', 'Duvet'], ['Sessel', 'Fauteuil'], ['Taschentuch', 'Nastuch']], 'Lavabo'),
    m(26, CH, [['Abitur', 'Matur'], ['Veranstaltung', 'Anlass'], ['Angebot', 'Offerte'], ['Familienstand', 'Zivilstand']], 'Zeugnis'),
    m(27, CH, [['Feldsalat', 'Nüsslisalat'], ['Butter', 'Anke'], ['Rote Bete', 'Randen'], ['Hähnchen', 'Poulet']], 'Peperoni'),
    m(28, CH, [['parken', 'parkieren'], ['umziehen', 'zügeln'], ['grillen', 'grillieren'], ['Gemüse putzen', 'rüsten']], 'retournieren'),
    m(29, CH, [['Klassenausflug', 'Schulreise'], ['Sportunterricht', 'Turnen'], ['Schulbank', 'Pult'], ['Abitur', 'Matur']], 'Pausenplatz'),
    m(30, CH, [['Stapel', 'Beige'], ['Schreibtisch', 'Pult'], ['Krankenhaus', 'Spital'], ['Hörnchen', 'Gipfeli']], 'Znüni'),
  ],
  order: [],
  place: [],
}

export default category
