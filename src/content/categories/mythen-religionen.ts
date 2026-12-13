import type { Category, MatchQuestion, OrderQuestion } from '../types'

const ID = 'mythen-religionen'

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
  name: 'Mythen & Religionen',
  group: 'Kultur',
  scope: 'welt',
  icon: 'Sparkles',
  match: [
    m(1, 'Welcher griechische Gott ist wofür zuständig?', [
      ['Zeus', 'Himmel und Donner'],
      ['Poseidon', 'Meer'],
      ['Hades', 'Totenreich'],
      ['Ares', 'Krieg'],
    ], 'Weisheit'),
    m(2, 'Welche griechische Gottheit ist wofür zuständig?', [
      ['Athene', 'Weisheit'],
      ['Aphrodite', 'Liebe und Schönheit'],
      ['Apollon', 'Musik und Weissagung'],
      ['Hermes', 'Götterbote und Handel'],
    ], 'Schmiedekunst'),
    m(3, 'Welche griechische Gottheit ist wofür zuständig?', [
      ['Hephaistos', 'Schmiedekunst'],
      ['Demeter', 'Getreide und Ernte'],
      ['Dionysos', 'Wein'],
      ['Artemis', 'Jagd und Mond'],
    ], 'Meer'),
    m(4, 'Welcher römische Name gehört zu welchem griechischen Gott?', [
      ['Zeus', 'Jupiter'],
      ['Hera', 'Juno'],
      ['Athene', 'Minerva'],
      ['Aphrodite', 'Venus'],
    ], 'Mars'),
    m(5, 'Welcher römische Name gehört zu welchem griechischen Gott?', [
      ['Ares', 'Mars'],
      ['Poseidon', 'Neptun'],
      ['Hades', 'Pluto'],
      ['Hermes', 'Merkur'],
    ], 'Vulcanus'),
    m(6, 'Welcher römische Name gehört zu welcher griechischen Gottheit?', [
      ['Hephaistos', 'Vulcanus'],
      ['Artemis', 'Diana'],
      ['Demeter', 'Ceres'],
      ['Dionysos', 'Bacchus'],
    ], 'Saturn'),
    m(7, 'Welcher nordische Gott ist wofür bekannt?', [
      ['Odin', 'Göttervater und Weisheit'],
      ['Thor', 'Donner und Hammer'],
      ['Loki', 'Streiche und Listen'],
      ['Freya', 'Liebe und Fruchtbarkeit'],
    ], 'Totenreich'),
    m(8, 'Was ist was in der nordischen Mythologie?', [
      ['Mjölnir', 'Hammer Thors'],
      ['Sleipnir', 'Achtbeiniges Ross Odins'],
      ['Yggdrasil', 'Weltenbaum'],
      ['Walhalla', 'Halle gefallener Krieger'],
    ], 'Regenbogenbrücke'),
    m(9, 'Welche Welt der nordischen Mythologie ist was?', [
      ['Midgard', 'Welt der Menschen'],
      ['Asgard', 'Heimat der Götter'],
      ['Hel', 'Reich der Toten'],
      ['Jötunheim', 'Land der Riesen'],
    ], 'Heimat der Lichtelfen'),
    m(10, 'Welcher ägyptische Gott ist wofür bekannt?', [
      ['Ra', 'Sonnengott'],
      ['Osiris', 'Herrscher der Toten'],
      ['Isis', 'Göttin der Magie'],
      ['Anubis', 'Gott der Einbalsamierung'],
    ], 'Gott der Schrift'),
    m(11, 'Welches Tier steht für welche ägyptische Gottheit?', [
      ['Horus', 'Falke'],
      ['Anubis', 'Schakal'],
      ['Sobek', 'Krokodil'],
      ['Bastet', 'Katze'],
    ], 'Ibis'),
    m(12, 'Welcher ägyptische Gott ist wofür zuständig?', [
      ['Thot', 'Schrift und Weisheit'],
      ['Hathor', 'Liebe und Musik'],
      ['Ptah', 'Handwerk und Schöpfung'],
      ['Seth', 'Wüste und Chaos'],
    ], 'Sonne'),
    m(13, 'Welche römische Gottheit ist wofür zuständig?', [
      ['Janus', 'Tore und Anfänge'],
      ['Saturn', 'Saat und Landwirtschaft'],
      ['Mars', 'Krieg'],
      ['Vesta', 'Herdfeuer'],
    ], 'Meer'),
    m(14, 'Welcher Held der griechischen Sage ist wofür bekannt?', [
      ['Herakles', 'Zwölf Aufgaben'],
      ['Odysseus', 'Irrfahrt heim nach Ithaka'],
      ['Perseus', 'Besiegte Medusa'],
      ['Theseus', 'Besiegte den Minotaurus'],
    ], 'Goldenes Vlies'),
    m(15, 'Welches Fabelwesen hat welches Merkmal?', [
      ['Medusa', 'Schlangen als Haare'],
      ['Minotaurus', 'Stierkopf im Labyrinth'],
      ['Zyklop', 'Nur ein Auge'],
      ['Kerberos', 'Dreiköpfiger Wachhund'],
    ], 'Flügelross'),
    m(16, 'Welche Figur gehört zu welcher Geschichte?', [
      ['Midas', 'Alles wird zu Gold'],
      ['Ikarus', 'Flug zu nah an der Sonne'],
      ['Sisyphos', 'Stein rollt immer zurück'],
      ['Narziss', 'Verliebt in sein Spiegelbild'],
    ], 'Am Felsen gefesselt'),
    m(17, 'Welcher antike Dichter schrieb welches Werk?', [
      ['Homer', 'Ilias'],
      ['Vergil', 'Aeneis'],
      ['Ovid', 'Metamorphosen'],
      ['Hesiod', 'Theogonie'],
    ], 'Die Orestie'),
    m(18, 'Welche Religion hat welche heilige Schrift?', [
      ['Islam', 'Koran'],
      ['Judentum', 'Tora'],
      ['Hinduismus', 'Veden'],
      ['Buddhismus', 'Tripitaka'],
    ], 'Avesta'),
    m(19, 'Welche Religion hat welches Gotteshaus?', [
      ['Islam', 'Moschee'],
      ['Judentum', 'Synagoge'],
      ['Sikhismus', 'Gurdwara'],
      ['Christentum', 'Kirche'],
    ], 'Mandir'),
    m(20, 'Welcher Ort ist für welche Religion besonders heilig?', [
      ['Islam', 'Mekka'],
      ['Sikhismus', 'Amritsar'],
      ['Hinduismus', 'Varanasi'],
      ['Buddhismus', 'Bodh Gaya'],
    ], 'Vatikanstadt'),
    m(21, 'Welche zentrale Gestalt gehört zu welcher Religion?', [
      ['Buddhismus', 'Siddhartha Gautama'],
      ['Sikhismus', 'Guru Nanak'],
      ['Zoroastrismus', 'Zarathustra'],
      ['Islam', 'Mohammed'],
    ], 'Konfuzius'),
    m(22, 'Welches Fest gehört zu welcher Religion?', [
      ['Opferfest', 'Islam'],
      ['Diwali', 'Hinduismus'],
      ['Pessach', 'Judentum'],
      ['Ostern', 'Christentum'],
    ], 'Buddhismus'),
    m(23, 'Was wird an welchem Fest gefeiert oder begangen?', [
      ['Weihnachten', 'Geburt Jesu'],
      ['Ostern', 'Auferstehung Jesu'],
      ['Pfingsten', 'Ausgiessung des Heiligen Geistes'],
      ['Jom Kippur', 'Versöhnungstag'],
    ], 'Fest des Fastenbrechens'),
    m(24, 'Was bedeutet der Begriff im Islam?', [
      ['Muezzin', 'Ruft zum Gebet auf'],
      ['Hadsch', 'Pilgerfahrt nach Mekka'],
      ['Ramadan', 'Fastenmonat'],
      ['Kaaba', 'Würfelförmiges Heiligtum'],
    ], 'Vorbeter'),
    m(25, 'Was bedeutet der Begriff im Judentum?', [
      ['Rabbiner', 'Religiöser Lehrer'],
      ['Sabbat', 'Wöchentlicher Ruhetag'],
      ['Kippa', 'Kopfbedeckung'],
      ['Menora', 'Siebenarmiger Leuchter'],
    ], 'Zehn Gebote'),
    m(26, 'Was bedeutet der Begriff in Hinduismus und Buddhismus?', [
      ['Karma', 'Wirkung der Taten'],
      ['Nirwana', 'Ende des Leidens'],
      ['Mantra', 'Heilige Silbe oder Formel'],
      ['Stupa', 'Kuppelbau mit Reliquien'],
    ], 'Heiliger Fluss'),
    m(27, 'Welcher hinduistische Gott ist wofür bekannt?', [
      ['Brahma', 'Schöpfer'],
      ['Vishnu', 'Erhalter'],
      ['Shiva', 'Zerstörer und Erneuerer'],
      ['Ganesha', 'Elefantenköpfiger Gott'],
    ], 'Affengott Hanuman'),
    m(28, 'Welches Symbol gehört zu welcher Religion?', [
      ['Davidstern', 'Judentum'],
      ['Kreuz', 'Christentum'],
      ['Om', 'Hinduismus'],
      ['Rad des Dharma', 'Buddhismus'],
    ], 'Islam'),
  ],
  order: [
    o(1, 'Ordne die Werke nach ihrer Entstehung, ungefähr.', 'früher', 'später', [
      ['Gilgamesch-Epos', -2100],
      ['Ilias', -750],
      ['Aeneis', -19],
      ['Nibelungenlied', 1200],
      ['Göttliche Komödie', 1320],
    ]),
    o(2, 'Ordne die Bauwerke nach ihrer Entstehung.', 'früher', 'später', [
      ['Grosse Pyramide von Gizeh', -2560],
      ['Parthenon in Athen', -438],
      ['Pantheon in Rom', 126],
      ['Hagia Sophia', 537],
      ['Petersdom in Rom', 1626],
    ]),
  ],
  place: [],
}

export default category
