import type { Category, MatchQuestion } from '../types'

type P = [string, string]
const m = (n: number, prompt: string, pairs: P[], decoy: string): MatchQuestion => ({
  id: `schweizerdeutsch-m${n}`,
  prompt,
  pairs: pairs.map(([target, answer]) => ({ target, answer })),
  decoy,
})

const HD = 'Was heisst das auf Hochdeutsch?'
const MA = 'Wie sagt man das auf Mundart?'

const category: Category = {
  id: 'schweizerdeutsch',
  name: 'Schweizerdeutsch',
  group: 'Sprache',
  scope: 'schweiz',
  icon: 'Languages',
  match: [
    m(1, HD, [['Chuchichäschtli', 'Küchenschrank'], ['Rüebli', 'Karotte'], ['Velo', 'Fahrrad'], ['Härdöpfel', 'Kartoffel']], 'Zwiebel'),
    m(2, 'Welche Mahlzeit ist gemeint?', [['Zmorge', 'Frühstück'], ['Znacht', 'Abendessen'], ['Zmittag', 'Mittagessen'], ['Zvieri', 'Nachmittagsimbiss']], 'Mitternachtssnack'),
    m(3, HD, [['Chriesi', 'Kirsche'], ['Zwätschge', 'Pflaume'], ['Nüsslisalat', 'Feldsalat'], ['Peperoni', 'Paprika']], 'Aprikose'),
    m(4, HD, [['Züpfe', 'Hefezopf'], ['Gipfeli', 'Croissant'], ['Glace', 'Eiscreme'], ['Rahm', 'Sahne']], 'Brezel'),
    m(5, HD, [['Finke', 'Hausschuhe'], ['Lismer', 'Pullover'], ['Tschope', 'Jacke'], ['Natel', 'Handy']], 'Regenschirm'),
    m(6, HD, [['lose', 'zuhören'], ['schaffe', 'arbeiten'], ['poschte', 'einkaufen'], ['zügle', 'umziehen']], 'reisen'),
    m(7, HD, [['hüüle', 'weinen'], ['gheie', 'fallen'], ['luege', 'schauen'], ['hocke', 'sitzen']], 'lachen'),
    m(8, 'Welches Zeitwort ist gemeint?', [['hüt', 'heute'], ['geschter', 'gestern'], ['morn', 'morgen'], ['vorgeschter', 'vorgestern']], 'übermorgen'),
    m(9, 'Welcher Wochentag ist gemeint?', [['Mäntig', 'Montag'], ['Zischtig', 'Dienstag'], ['Dunschtig', 'Donnerstag'], ['Fritig', 'Freitag']], 'Sonntag'),
    m(10, 'Welcher Körperteil ist gemeint?', [['Gring', 'Kopf'], ['Tuume', 'Daumen'], ['Gnick', 'Nacken'], ['Füdli', 'Hintern']], 'Schulter'),
    m(11, HD, [['Bueb', 'Junge'], ['Meitli', 'Mädchen'], ['Götti', 'Pate'], ['Gspänli', 'Kamerad']], 'Nachbar'),
    m(12, HD, [['Uf Widerluege', 'Auf Wiedersehen'], ['Äxgüsi', 'Entschuldigung'], ['En Guete', 'Guten Appetit'], ['Merci', 'Danke']], 'Willkommen'),
    m(13, HD, [['Hoi', 'Hallo'], ['Tschau', 'Tschüss'], ['Gäll', 'nicht wahr'], ['Merci vilmal', 'Vielen Dank']], 'Gute Nacht'),
    m(14, 'Welcher Dialekt gehört zu welcher Stadt oder welchem Kanton?', [['Bärndütsch', 'Bern'], ['Baseldytsch', 'Basel'], ['Züritüütsch', 'Zürich'], ['Walliserdütsch', 'Wallis']], 'Thurgau'),
    m(15, 'Wo wird dieser Dialekt gesprochen?', [['Luzärndütsch', 'Luzern'], ['Bündnerdütsch', 'Graubünden'], ['Thurgauerdütsch', 'Thurgau'], ['Schaffhuuserdütsch', 'Schaffhausen']], 'Zug'),
    m(16, 'Welcher Raum oder welches Gebäude ist gemeint?', [['Chuchi', 'Küche'], ['Stube', 'Wohnzimmer'], ['Chäller', 'Keller'], ['Schüür', 'Scheune']], 'Dachboden'),
    m(17, HD, [['Büsi', 'Katze'], ['Güggel', 'Hahn'], ['Schnägg', 'Schnecke'], ['Eichhörnli', 'Eichhörnchen']], 'Hase'),
    m(18, HD, [['gäbig', 'praktisch'], ['zwäg', 'fit'], ['gruusig', 'eklig'], ['lässig', 'cool']], 'langweilig'),
    m(19, 'Was bedeutet das Mundartwort?', [['Gwunder', 'Neugier'], ['Plausch', 'Spass'], ['Gstürm', 'Aufregung'], ['hässig', 'wütend']], 'Ruhe'),
    m(20, 'Wer ist gemeint?', [['Grosi', 'Grossmutter'], ['Gotte', 'Patin'], ['Götti', 'Pate'], ['Grosspapi', 'Grossvater']], 'Tante'),
    m(21, HD, [['Trottinett', 'Tretroller'], ['Pneu', 'Reifen'], ['Natel', 'Handy'], ['Hosesack', 'Hosentasche']], 'Kinderwagen'),
    m(22, 'Was bedeutet das Wetterwort?', [['Bise', 'kalter Nordostwind'], ['Föhn', 'warmer Fallwind'], ['Gwitter', 'Gewitter'], ['Rägeboge', 'Regenbogen']], 'Hagelkorn'),
    m(23, 'Welche Zahl ist gemeint?', [['föif', 'fünf'], ['sächs', 'sechs'], ['nüün', 'neun'], ['zwänzg', 'zwanzig']], 'sieben'),
    m(24, 'Was bedeutet diese Redewendung?', [['Hans was Heiri', 'einerlei'], ['e Vogel ha', 'spinnen'], ['Hüehnerhut ha', 'Gänsehaut haben'], ['Plausch ha', 'Spass haben']], 'Hunger haben'),
    m(25, 'Welche Person oder welches Fest ist gemeint?', [['Samichlaus', 'Nikolaus'], ['Chilbi', 'Jahrmarkt'], ['Fasnacht', 'Karneval'], ['Schmutzli', 'Begleiter des Nikolaus']], 'Osterhase'),
    m(26, HD, [['Beiz', 'Wirtshaus'], ['Metzg', 'Metzgerei'], ['Chäsi', 'Käserei'], ['Poscht', 'Postamt']], 'Apotheke'),
    m(27, HD, [['Brötli', 'Brötchen'], ['Hörnli', 'Hörnchennudeln'], ['Gschwellti', 'Pellkartoffeln'], ['Chnöpfli', 'Spätzle']], 'Bratwurst'),
    m(28, MA, [['Kartoffel', 'Härdöpfel'], ['Frühstück', 'Zmorge'], ['Katze', 'Büsi'], ['Hahn', 'Güggel']], 'Poulet'),
    m(29, MA, [['zuhören', 'lose'], ['umziehen', 'zügle'], ['einkaufen', 'poschte'], ['weinen', 'hüüle']], 'hocke'),
    m(30, MA, [['Kopf', 'Gring'], ['Daumen', 'Tuume'], ['Jacke', 'Tschope'], ['Hausschuhe', 'Finke']], 'Füdli'),
  ],
  order: [],
  place: [],
}

export default category
