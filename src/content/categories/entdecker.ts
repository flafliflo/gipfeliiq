import type { Category, MatchQuestion, OrderQuestion } from '../types'

const ID = 'entdecker'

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
  name: 'Entdecker & Seefahrer',
  group: 'Geschichte',
  scope: 'welt',
  icon: 'Sailboat',
  match: [
    m(1, 'Was gelang welchem Entdecker?', [
      ['Kolumbus', 'Landung in der Karibik 1492'],
      ['Vasco da Gama', 'Seeweg nach Indien'],
      ['Bartolomeu Dias', 'Umsegelte das Kap der Guten Hoffnung'],
      ['Vasco Núñez de Balboa', 'Sah als erster Europäer den Pazifik'],
    ], 'Magellanstrasse'),
    m(2, 'Was wird mit welchem Entdecker verbunden?', [
      ['James Cook', 'Hawaii-Inseln'],
      ['Abel Tasman', 'Tasmanien'],
      ['David Livingstone', 'Victoriafälle'],
      ['Vitus Bering', 'Beringstrasse'],
    ], 'Amazonas'),
    m(3, 'In wessen Auftrag segelten diese Entdecker?', [
      ['Kolumbus', 'Spanien'],
      ['Vasco da Gama', 'Portugal'],
      ['James Cook', 'Grossbritannien'],
      ['Abel Tasman', 'Niederlande'],
    ], 'Frankreich'),
    m(4, 'Aus welchem Land stammte der Entdecker?', [
      ['Kolumbus', 'Italien'],
      ['James Cook', 'England'],
      ['Roald Amundsen', 'Norwegen'],
      ['Abel Tasman', 'Niederlande'],
    ], 'Portugal'),
    m(5, 'Aus welchem Land stammte der Entdecker?', [
      ['Magellan', 'Portugal'],
      ['Alexander von Humboldt', 'Deutschland'],
      ['Edmund Hillary', 'Neuseeland'],
      ['Fridtjof Nansen', 'Norwegen'],
    ], 'Schweden'),
    m(6, 'Wer war der Erste?', [
      ['Roald Amundsen', 'Am Südpol'],
      ['Edmund Hillary', 'Auf dem Mount Everest'],
      ['Juri Gagarin', 'Im Weltall'],
      ['Neil Armstrong', 'Auf dem Mond'],
    ], 'Alleinflug über den Atlantik'),
    m(7, 'Mit welchem Schiff oder Floss ist die Person verbunden?', [
      ['Kolumbus', 'Santa María'],
      ['James Cook', 'Endeavour'],
      ['Thor Heyerdahl', 'Kon-Tiki'],
      ['Ernest Shackleton', 'Endurance'],
    ], 'Mayflower'),
    m(8, 'In welcher Weltgegend forschte die Person?', [
      ['David Livingstone', 'Afrika'],
      ['Alexander von Humboldt', 'Südamerika'],
      ['James Cook', 'Pazifik'],
      ['Sven Hedin', 'Zentralasien'],
    ], 'Grönland'),
    m(9, 'Was ist mit welchem Entdecker verbunden?', [
      ['Jacques Cartier', 'St.-Lorenz-Strom'],
      ['Henry Hudson', 'Hudsonbai'],
      ['Francisco de Orellana', 'Fahrt den Amazonas hinab'],
      ['Lewis und Clark', 'Überlandreise zum Pazifik'],
    ], 'Viktoriasee'),
    m(10, 'Womit ist die Person verbunden?', [
      ['Hernán Cortés', 'Eroberung des Aztekenreichs'],
      ['Francisco Pizarro', 'Eroberung des Inkareichs'],
      ['Marco Polo', 'Reise an den Hof Kublai Khans'],
      ['Zheng He', 'Chinesische Schatzflotten'],
    ], 'Nilquellen'),
    m(11, 'Was hat die Person in der Polarforschung geleistet?', [
      ['Roald Amundsen', 'Erster am Südpol'],
      ['Robert Falcon Scott', 'Zweiter am Südpol, kehrte nicht zurück'],
      ['Fridtjof Nansen', 'Drift mit der Fram im Eis'],
      ['John Franklin', 'Verschollen bei der Nordwestpassage'],
    ], 'Erste Überquerung der Antarktis'),
    m(12, 'Was ist nach dem Entdecker benannt?', [
      ['James Cook', 'Cookinseln'],
      ['Ferdinand Magellan', 'Magellanstrasse'],
      ['William Baffin', 'Baffininsel'],
      ['Amerigo Vespucci', 'Amerika'],
    ], 'Barentssee'),
    m(13, 'Wohin segelte oder reiste die Person?', [
      ['Marco Polo', 'China'],
      ['Leif Eriksson', 'Vinland (Nordamerika)'],
      ['Erik der Rote', 'Grönland'],
      ['Vasco da Gama', 'Indien'],
    ], 'Australien'),
    m(14, 'Wer vollbrachte diese Leistung?', [
      ['Umsegelte 1488 das Kap der Guten Hoffnung', 'Bartolomeu Dias'],
      ['Fand 1498 den Seeweg nach Indien', 'Vasco da Gama'],
      ['Erreichte 1911 den Südpol', 'Roald Amundsen'],
      ['Bestieg 1953 den Mount Everest', 'Edmund Hillary'],
    ], 'Ferdinand Magellan'),
    m(15, 'Welcher Luftfahrtpionier ist wofür bekannt?', [
      ['Charles Lindbergh', 'Nonstop-Alleinflug über den Atlantik'],
      ['Louis Blériot', 'Flug über den Ärmelkanal'],
      ['Brüder Wright', 'Erster Motorflug'],
      ['Auguste Piccard', 'Ballonflug in die Stratosphäre'],
    ], 'Erster Mensch im Weltall'),
    m(16, 'Womit ist die Person verbunden?', [
      ['Thor Heyerdahl', 'Floss Kon-Tiki'],
      ['Jacques Cousteau', 'Forschungsschiff Calypso'],
      ['Juri Gagarin', 'Raumschiff Wostok 1'],
      ['Neil Armstrong', 'Mission Apollo 11'],
    ], 'Raumfähre Challenger'),
    m(17, 'Für welches Land gilt die Person als europäischer Entdecker?', [
      ['Pedro Álvares Cabral', 'Brasilien'],
      ['Abel Tasman', 'Neuseeland'],
      ['Christoph Kolumbus', 'Kuba'],
      ['Ferdinand Magellan', 'Philippinen'],
    ], 'Japan'),
    m(18, 'Welche Rolle spielte die Person?', [
      ['Tenzing Norgay', 'Erstbesteigung des Everest mit Hillary'],
      ['Sacajawea', 'Dolmetscherin der Lewis-und-Clark-Expedition'],
      ['Juan Sebastián Elcano', 'Vollendete Magellans Weltumsegelung'],
      ['Henry Morton Stanley', 'Fand den verschollenen Livingstone'],
    ], 'Erster am Südpol'),
    m(19, 'Wofür dient dieses Navigationsmittel?', [
      ['Kompass', 'Zeigt die Himmelsrichtung'],
      ['Sextant', 'Misst Sternhöhe über dem Horizont'],
      ['Chronometer', 'Hilft bei der Längenbestimmung'],
      ['Logbuch', 'Schiffstagebuch'],
    ], 'Misst die Meerestiefe'),
    m(20, 'Welchem Volk oder Raum wird der Schiffstyp zugeordnet?', [
      ['Karavelle', 'Portugal'],
      ['Langschiff', 'Wikinger'],
      ['Dschunke', 'China'],
      ['Kogge', 'Hanse'],
    ], 'Polynesien'),
    m(21, 'Auf welchem Kontinent liegt das Kap?', [
      ['Kap der Guten Hoffnung', 'Afrika'],
      ['Kap Hoorn', 'Südamerika'],
      ['Nordkap', 'Europa'],
      ['Kap York', 'Australien'],
    ], 'Asien'),
    m(22, 'Welche Pionierin ist wofür bekannt?', [
      ['Amelia Earhart', 'Erste Frau im Alleinflug über den Atlantik'],
      ['Walentina Tereschkowa', 'Erste Frau im Weltall'],
      ['Junko Tabei', 'Erste Frau auf dem Mount Everest'],
      ['Maria Sibylla Merian', 'Forschungsreise nach Surinam'],
    ], 'Erste Frau auf dem Mond'),
    m(23, 'Aus welcher Stadt stammte die Person?', [
      ['Kolumbus', 'Genua'],
      ['Marco Polo', 'Venedig'],
      ['Amerigo Vespucci', 'Florenz'],
      ['Heinrich der Seefahrer', 'Porto'],
    ], 'Lissabon'),
    m(24, 'Wer machte die Erstbesteigung?', [
      ['Matterhorn', 'Edward Whymper'],
      ['Mont Blanc', 'Balmat und Paccard'],
      ['Mount Everest', 'Hillary und Tenzing'],
      ['Kilimandscharo', 'Hans Meyer'],
    ], 'Reinhold Messner'),
    m(25, 'Was ist mit der Schweizer Forscherpersönlichkeit verbunden?', [
      ['Johann Ludwig Burckhardt', 'Wiederentdeckung von Petra'],
      ['Auguste Piccard', 'Stratosphärenflug 1931'],
      ['Jacques Piccard', 'Tauchgang in den Marianengraben'],
      ['Louis Agassiz', 'Eiszeittheorie'],
    ], 'Reise zum Nordpol'),
    m(26, 'Welche Gewässer verbindet die Wasserstrasse?', [
      ['Suezkanal', 'Mittelmeer und Rotes Meer'],
      ['Panamakanal', 'Atlantik und Pazifik'],
      ['Bosporus', 'Schwarzes Meer und Marmarameer'],
      ['Strasse von Gibraltar', 'Atlantik und Mittelmeer'],
    ], 'Nordsee und Ostsee'),
  ],
  order: [
    o(1, 'Ordne die Reisen und Entdeckungen nach dem Jahr.', 'früher', 'später', [
      ['Kolumbus erreicht die Karibik', 1492],
      ['Magellans Flotte bricht auf', 1519],
      ['Tasman sichtet Tasmanien', 1642],
      ['Cooks erste Reise beginnt', 1768],
      ['Amundsen erreicht den Südpol', 1911],
    ]),
    o(2, 'Ordne die Pionierleistungen nach dem Jahr.', 'früher', 'später', [
      ['Amundsen am Südpol', 1911],
      ['Lindberghs Atlantikflug', 1927],
      ['Erstbesteigung des Everest', 1953],
      ['Gagarin im Weltall', 1961],
      ['Armstrong auf dem Mond', 1969],
    ]),
    o(3, 'Ordne die Reisen nach dem ungefähren Jahr.', 'früher', 'später', [
      ['Leif Eriksson in Vinland', 1000],
      ['Marco Polo bricht nach Asien auf', 1271],
      ['Kolumbus in der Karibik', 1492],
      ['Cook bricht zur ersten Reise auf', 1768],
      ['Amundsen am Südpol', 1911],
    ]),
    o(4, 'Ordne die Expeditionen nach dem Jahr.', 'früher', 'später', [
      ['Cooks erste Reise', 1768],
      ['Lewis-und-Clark-Expedition', 1804],
      ['Livingstone sieht die Victoriafälle', 1855],
      ['Nansens Fram-Expedition', 1893],
      ['Amundsen am Südpol', 1911],
    ]),
  ],
  place: [],
}

export default category
