// Runde «Schätzen»: Alle tippen eine Zahl, die nächste gewinnt.
// Die Werte stehen nicht hier, sondern in der Reihenfolge-Frage der Kategorie (questionId).
// Aufgenommen ist nur, was fest bleibt: keine Einwohnerzahlen, Preise, Rekorde oder Ungefähr-Werte.
// Alle Werte sind ganze Zahlen, damit am Handy der einfache Ziffernblock reicht.

export interface EstimatePrompt {
  categoryId: string
  /** Reihenfolge-Frage, aus der die Werte kommen */
  questionId: string
  /** Frage mit genau einem Platzhalter {x}; sie passt zu jedem Eintrag in `items` */
  ask: string
  /** «Jahr» bei Jahreszahlen, sonst die Einheit der Frage */
  unit: string
  /** Genaue Beschriftungen aus der Reihenfolge-Frage */
  items: string[]
}

const BORN = 'In welchem Jahr kam {x} zur Welt?'
const WHEN = 'In welchem Jahr war das: {x}?'
const MOUNTAIN = 'Wie hoch ist der Berg «{x}»?'
const COUNTRY_AREA = 'Wie viele Quadratkilometer gross ist dieses Land: {x}?'
const LAKE_AREA = 'Wie viele Quadratkilometer gross ist dieser See: {x}?'
const CANTON_AREA = 'Wie viele Quadratkilometer gross ist der Kanton {x}?'
const CANTON_JOINED = 'In welchem Jahr trat dieser Kanton der Eidgenossenschaft bei: {x}?'
const INDEPENDENT = 'In welchem Jahr wurde dieses Land unabhängig: {x}?'
const COMPANY = 'In welchem Jahr wurde die Firma «{x}» gegründet?'
const FIRST_TIME = 'In welchem Jahr gab es das zum ersten Mal: {x}?'
const PASS = 'Auf welcher Höhe liegt dieser Pass: {x}?'
const TUNNEL_OPENED = 'In welchem Jahr wurde dieser Tunnel eröffnet: {x}?'
const TUNNEL_LENGTH = 'Wie viele Kilometer lang ist dieser Tunnel: {x}?'
const BOOK = 'In welchem Jahr erschien das Werk «{x}»?'
const BUILDING_HEIGHT = 'Wie hoch ist dieses Bauwerk: {x}?'

export const estimates: EstimatePrompt[] = [
  // Afrika
  { categoryId: 'afrika', questionId: 'afrika-o1', ask: COUNTRY_AREA, unit: 'km²', items: ['Ruanda', 'Kenia', 'Algerien'] },
  { categoryId: 'afrika', questionId: 'afrika-o3', ask: MOUNTAIN, unit: 'm', items: ['Tafelberg', 'Toubkal', 'Mount Kenya', 'Kilimandscharo'] },
  { categoryId: 'afrika', questionId: 'afrika-o5', ask: INDEPENDENT, unit: 'Jahr', items: ['Ghana', 'Kenia', 'Namibia', 'Südsudan'] },
  { categoryId: 'afrika', questionId: 'afrika-o6', ask: WHEN, unit: 'Jahr', items: ['Vasco da Gama umsegelt das Kap', 'Eröffnung des Suezkanals', 'Mandela wird freigelassen', 'Fussball-WM in Südafrika'] },

  // Alltag in der Schweiz
  { categoryId: 'alltag-schweiz', questionId: 'alltag-schweiz-o6', ask: 'Seit welchem Jahr gibt es das: {x}?', unit: 'Jahr', items: ['SBB', 'Migros', 'AHV', 'Rega'] },
  { categoryId: 'alltag-schweiz', questionId: 'alltag-schweiz-o7', ask: 'Seit welchem Jahr gibt es das Schweizer Produkt «{x}»?', unit: 'Jahr', items: ['Soldatenmesser', 'Ovomaltine', 'Toblerone', 'Rivella', 'Swatch'] },

  // Alte Eidgenossenschaft
  { categoryId: 'alte-eidgenossenschaft', questionId: 'alte-eidgenossenschaft-o1', ask: 'In welchem Jahr war die Schlacht bei {x}?', unit: 'Jahr', items: ['Morgarten', 'Laupen', 'Sempach', 'Murten', 'Marignano'] },
  { categoryId: 'alte-eidgenossenschaft', questionId: 'alte-eidgenossenschaft-o2', ask: CANTON_JOINED, unit: 'Jahr', items: ['Basel'] },
  { categoryId: 'alte-eidgenossenschaft', questionId: 'alte-eidgenossenschaft-o3', ask: WHEN, unit: 'Jahr', items: ['Zwingli kommt nach Zürich', 'Calvin kommt nach Genf', 'Westfälischer Friede'] },
  { categoryId: 'alte-eidgenossenschaft', questionId: 'alte-eidgenossenschaft-o4', ask: WHEN, unit: 'Jahr', items: ['Ältester Bundesbrief', 'Stanser Verkommnis', 'Schlacht bei Dornach'] },
  { categoryId: 'alte-eidgenossenschaft', questionId: 'alte-eidgenossenschaft-o6', ask: BORN, unit: 'Jahr', items: ['Niklaus von Flüe', 'Huldrych Zwingli', 'Johannes Calvin', 'Jean-Jacques Rousseau', 'Johann Heinrich Pestalozzi'] },
  { categoryId: 'alte-eidgenossenschaft', questionId: 'alte-eidgenossenschaft-o7', ask: WHEN, unit: 'Jahr', items: ['Gründung der Stadt Bern', 'Schlacht bei Näfels'] },

  // Amerika
  { categoryId: 'amerika', questionId: 'amerika-o1', ask: COUNTRY_AREA, unit: 'km²', items: ['Jamaika', 'Costa Rica', 'Chile', 'Argentinien'] },
  { categoryId: 'amerika', questionId: 'amerika-o3', ask: MOUNTAIN, unit: 'm', items: ['Mount Washington', 'Mount Whitney', 'Denali', 'Aconcagua'] },
  { categoryId: 'amerika', questionId: 'amerika-o5', ask: INDEPENDENT, unit: 'Jahr', items: ['USA', 'Brasilien', 'Jamaika'] },

  // Asien und Ozeanien
  { categoryId: 'asien-ozeanien', questionId: 'asien-ozeanien-o1', ask: COUNTRY_AREA, unit: 'km²', items: ['Bhutan', 'Japan', 'Mongolei'] },
  { categoryId: 'asien-ozeanien', questionId: 'asien-ozeanien-o3', ask: MOUNTAIN, unit: 'm', items: ['Fuji', 'Puncak Jaya', 'Ararat', 'Mount Everest'] },
  { categoryId: 'asien-ozeanien', questionId: 'asien-ozeanien-o5', ask: INDEPENDENT, unit: 'Jahr', items: ['Indien', 'Singapur'] },
  { categoryId: 'asien-ozeanien', questionId: 'asien-ozeanien-o6', ask: WHEN, unit: 'Jahr', items: ['Cook landet in der Botany Bay', 'Erste Flotte erreicht Sydney', 'Australien wird Bundesstaat'] },
  { categoryId: 'asien-ozeanien', questionId: 'asien-ozeanien-o7', ask: 'In welchem Jahr war dieser Bau fertig: {x}?', unit: 'Jahr', items: ['Verbotene Stadt', 'Petronas-Türme'] },

  // Berge
  { categoryId: 'berge', questionId: 'berge-o1', ask: MOUNTAIN, unit: 'm ü. M.', items: ['Säntis', 'Eiger', 'Jungfrau', 'Matterhorn', 'Dufourspitze'] },
  { categoryId: 'berge', questionId: 'berge-o2', ask: MOUNTAIN, unit: 'm ü. M.', items: ['Pilatus', 'Titlis', 'Tödi', 'Finsteraarhorn'] },
  { categoryId: 'berge', questionId: 'berge-o3', ask: MOUNTAIN, unit: 'm ü. M.', items: ['Uetliberg', 'Napf', 'Rigi Kulm', 'Schilthorn'] },
  { categoryId: 'berge', questionId: 'berge-o4', ask: MOUNTAIN, unit: 'm ü. M.', items: ['Chasseral', 'Niesen', 'Piz Kesch', 'Dom'] },
  { categoryId: 'berge', questionId: 'berge-o5', ask: MOUNTAIN, unit: 'm ü. M.', items: ['Stockhorn', 'Piz Bernina'] },
  { categoryId: 'berge', questionId: 'berge-o6', ask: MOUNTAIN, unit: 'm ü. M.', items: ['Piz Buin', 'Weisshorn'] },
  { categoryId: 'berge', questionId: 'berge-o7', ask: MOUNTAIN, unit: 'm ü. M.', items: ['Dents du Midi', 'Wetterhorn', 'Aletschhorn'] },
  { categoryId: 'berge', questionId: 'berge-o8', ask: MOUNTAIN, unit: 'm ü. M.', items: ['Moléson', 'Glärnisch', 'Bietschhorn'] },

  // Biologie und Körper
  { categoryId: 'biologie-koerper', questionId: 'biologie-koerper-o3', ask: 'In welchem Jahr wurde das veröffentlicht: {x}?', unit: 'Jahr', items: ['Entstehung der Arten (Darwin)', 'Struktur der DNA'] },

  // Bräuche und Feste
  { categoryId: 'braeuche-feste', questionId: 'braeuche-feste-o1', ask: 'Der wievielte Tag im Jahr ist das (ohne Schaltjahr): {x}?', unit: 'Tag im Jahr', items: ['Chalandamarz', 'Bundesfeier', 'Samichlaus', 'Weihnachten'] },
  { categoryId: 'braeuche-feste', questionId: 'braeuche-feste-o2', ask: 'Der wievielte Tag im Jahr ist das (ohne Schaltjahr): {x}?', unit: 'Tag im Jahr', items: ['Allerheiligen'] },
  { categoryId: 'braeuche-feste', questionId: 'braeuche-feste-o3', ask: WHEN, unit: 'Jahr', items: ['Angriff der Escalade', 'Erste Bundesfeier', 'Bundesfeiertag per Abstimmung'] },

  // Entdecker
  { categoryId: 'entdecker', questionId: 'entdecker-o1', ask: WHEN, unit: 'Jahr', items: ['Kolumbus erreicht die Karibik', 'Magellans Flotte bricht auf', 'Tasman sichtet Tasmanien', 'Cooks erste Reise beginnt', 'Amundsen erreicht den Südpol'] },
  { categoryId: 'entdecker', questionId: 'entdecker-o2', ask: WHEN, unit: 'Jahr', items: ['Lindberghs Atlantikflug', 'Erstbesteigung des Everest', 'Gagarin im Weltall', 'Armstrong auf dem Mond'] },
  { categoryId: 'entdecker', questionId: 'entdecker-o3', ask: WHEN, unit: 'Jahr', items: ['Marco Polo bricht nach Asien auf'] },
  { categoryId: 'entdecker', questionId: 'entdecker-o4', ask: WHEN, unit: 'Jahr', items: ['Livingstone sieht die Victoriafälle'] },

  // Erfindungen
  { categoryId: 'erfindungen', questionId: 'erfindungen-o1', ask: FIRST_TIME, unit: 'Jahr', items: ['Voltasche Säule (Batterie)', 'Dynamit', 'Automobil von Carl Benz', 'Motorflug der Brüder Wright'] },
  { categoryId: 'erfindungen', questionId: 'erfindungen-o2', ask: 'In welchem Jahr wurde das erfunden oder entdeckt: {x}?', unit: 'Jahr', items: ['Röntgenstrahlen', 'Penicillin', 'Computer Z3', 'Transistor', 'World Wide Web'] },
  { categoryId: 'erfindungen', questionId: 'erfindungen-o3', ask: FIRST_TIME, unit: 'Jahr', items: ['Pockenimpfung', 'Daguerreotypie (Fotografie)', 'Phonograph'] },
  { categoryId: 'erfindungen', questionId: 'erfindungen-o4', ask: FIRST_TIME, unit: 'Jahr', items: ['Milchschokolade', 'Offiziersmesser'] },
  { categoryId: 'erfindungen', questionId: 'erfindungen-o6', ask: FIRST_TIME, unit: 'Jahr', items: ['Draisine von Karl Drais', 'Düsenflugzeug Heinkel He 178', 'Satellit Sputnik 1'] },
  { categoryId: 'erfindungen', questionId: 'erfindungen-o7', ask: FIRST_TIME, unit: 'Jahr', items: ['Kinofilm der Brüder Lumière', 'Funksignal über den Atlantik (Marconi)'] },
  { categoryId: 'erfindungen', questionId: 'erfindungen-o8', ask: FIRST_TIME, unit: 'Jahr', items: ['Rechenmaschine von Pascal'] },

  // Essen der Welt
  { categoryId: 'essen-welt', questionId: 'essen-welt-o3', ask: 'Seit welchem Jahr kann man das kaufen: {x}?', unit: 'Jahr', items: ['Coca-Cola', 'Nutella', 'Red Bull'] },
  { categoryId: 'essen-welt', questionId: 'essen-welt-o8', ask: 'Seit welchem Jahr gibt es das: {x}?', unit: 'Jahr', items: ['Maggi-Würze', 'Guide Michelin', 'McDonald’s', 'Max Havelaar Schweiz'] },

  // Europa
  { categoryId: 'europa', questionId: 'europa-o1', ask: COUNTRY_AREA, unit: 'km²', items: ['Malta', 'Luxemburg', 'Schweiz', 'Deutschland'] },
  { categoryId: 'europa', questionId: 'europa-o3', ask: MOUNTAIN, unit: 'm', items: ['Ben Nevis', 'Zugspitze', 'Grossglockner', 'Elbrus'] },
  { categoryId: 'europa', questionId: 'europa-o4', ask: 'Wie viele Kilometer lang ist dieser Fluss: {x}?', unit: 'km', items: ['Themse', 'Seine'] },
  { categoryId: 'europa', questionId: 'europa-o5', ask: 'In welchem Jahr trat {x} der EU oder ihrer Vorgängerin bei?', unit: 'Jahr', items: ['Dänemark', 'Spanien', 'Schweden', 'Kroatien'] },

  // Film und Serien
  { categoryId: 'film-serien', questionId: 'film-serien-o1', ask: 'In welchem Jahr kam der Film «{x}» heraus?', unit: 'Jahr', items: ['Casablanca', 'Psycho', 'Star Wars', 'Titanic'] },
  { categoryId: 'film-serien', questionId: 'film-serien-o2', ask: 'In welchem Jahr kam der Film «{x}» heraus?', unit: 'Jahr', items: ['Der weisse Hai', 'Zurück in die Zukunft', 'Jurassic Park', 'Matrix', 'Avatar'] },
  { categoryId: 'film-serien', questionId: 'film-serien-o3', ask: 'In welchem Jahr kam der Disney-Trickfilm «{x}» heraus?', unit: 'Jahr', items: ['Schneewittchen', 'Bambi', 'Das Dschungelbuch', 'Der König der Löwen', 'Die Eiskönigin'] },
  { categoryId: 'film-serien', questionId: 'film-serien-o4', ask: 'In welchem Jahr kam der Schweizer Film «{x}» heraus?', unit: 'Jahr', items: ['Heidi (Comencini)', 'Die Schweizermacher', 'Reise der Hoffnung', 'Vitus'] },
  { categoryId: 'film-serien', questionId: 'film-serien-o5', ask: 'In welchem Jahr startete die Serie «{x}»?', unit: 'Jahr', items: ['Die Simpsons', 'Friends', 'Breaking Bad', 'Stranger Things'] },
  { categoryId: 'film-serien', questionId: 'film-serien-o6', ask: 'In welchem Jahr kam der Star-Wars-Film «{x}» heraus?', unit: 'Jahr', items: ['Das Imperium schlägt zurück', 'Das Erwachen der Macht'] },
  { categoryId: 'film-serien', questionId: 'film-serien-o7', ask: 'In welchem Jahr kam der James-Bond-Film «{x}» heraus?', unit: 'Jahr', items: ['Dr. No', 'Casino Royale (Daniel Craig)', 'Skyfall'] },
  { categoryId: 'film-serien', questionId: 'film-serien-o8', ask: 'In welchem Jahr kam der Pixar-Film «{x}» heraus?', unit: 'Jahr', items: ['Toy Story', 'Findet Nemo', 'Alles steht Kopf'] },

  // Fussball
  { categoryId: 'fussball', questionId: 'fussball-o1', ask: 'In welchem Jahr gab es hier die erste Fussball-WM der Männer: {x}?', unit: 'Jahr', items: ['Uruguay', 'Italien', 'Brasilien', 'Schweiz', 'Schweden'] },
  { categoryId: 'fussball', questionId: 'fussball-o2', ask: 'In welchem Jahr gab es hier die erste Fussball-WM der Männer: {x}?', unit: 'Jahr', items: ['Mexiko', 'USA', 'Südkorea'] },
  { categoryId: 'fussball', questionId: 'fussball-o4', ask: 'In welchem Jahr wurde dieser Fussballclub gegründet: {x}?', unit: 'Jahr', items: ['FC St. Gallen', 'Grasshopper Club', 'FC Basel', 'FC Zürich', 'Young Boys'] },
  { categoryId: 'fussball', questionId: 'fussball-o5', ask: 'In welchem Jahr wurde dieser Fussballclub gegründet: {x}?', unit: 'Jahr', items: ['Servette', 'Lausanne-Sport', 'FC Luzern', 'FC Lugano'] },

  // Gaming
  { categoryId: 'gaming', questionId: 'gaming-o1', ask: 'In welchem Jahr kam die Konsole «{x}» auf den Markt?', unit: 'Jahr', items: ['Atari 2600', 'Game Boy', 'Xbox', 'Wii', 'Switch'] },
  { categoryId: 'gaming', questionId: 'gaming-o2', ask: 'In welchem Jahr erschien das Spiel «{x}»?', unit: 'Jahr', items: ['Pong', 'Pac-Man', 'Super Mario Bros.', 'Fortnite'] },
  { categoryId: 'gaming', questionId: 'gaming-o3', ask: 'In welchem Jahr kam die Konsole «{x}» auf den Markt?', unit: 'Jahr', items: ['PlayStation', 'PlayStation 5'] },
  { categoryId: 'gaming', questionId: 'gaming-o4', ask: 'In welchem Jahr kam die Konsole «{x}» auf den Markt?', unit: 'Jahr', items: ['Nintendo 64', 'GameCube'] },
  { categoryId: 'gaming', questionId: 'gaming-o5', ask: 'In welchem Jahr erschien das Spiel «{x}»?', unit: 'Jahr', items: ['Super Mario 64'] },
  { categoryId: 'gaming', questionId: 'gaming-o7', ask: 'In welchem Jahr erschien das Spiel «{x}»?', unit: 'Jahr', items: ['Die Sims', 'World of Warcraft'] },
  { categoryId: 'gaming', questionId: 'gaming-o8', ask: 'In welchem Jahr erschien das Zelda-Spiel «{x}»?', unit: 'Jahr', items: ['Breath of the Wild'] },

  // Italianità
  { categoryId: 'italianita', questionId: 'italianita-o2', ask: 'Auf welcher Höhe liegt das Tessiner Dorf {x}?', unit: 'm ü. M.', items: ['Airolo'] },
  { categoryId: 'italianita', questionId: 'italianita-o3', ask: WHEN, unit: 'Jahr', items: ['Tessin wird Kanton', 'erstes Filmfestival in Locarno'] },

  // Kantone
  { categoryId: 'kantone', questionId: 'kantone-o1', ask: CANTON_JOINED, unit: 'Jahr', items: ['Zürich', 'Freiburg', 'Aargau', 'Jura'] },
  { categoryId: 'kantone', questionId: 'kantone-o2', ask: CANTON_JOINED, unit: 'Jahr', items: ['Luzern', 'Bern', 'Solothurn', 'Appenzell', 'Neuenburg'] },
  { categoryId: 'kantone', questionId: 'kantone-o3', ask: CANTON_AREA, unit: 'km²', items: ['Basel-Stadt', 'Zug', 'Aargau', 'Waadt', 'Graubünden'] },
  { categoryId: 'kantone', questionId: 'kantone-o4', ask: CANTON_AREA, unit: 'km²', items: ['Glarus', 'Thurgau', 'Luzern', 'Tessin', 'Wallis'] },
  { categoryId: 'kantone', questionId: 'kantone-o7', ask: CANTON_AREA, unit: 'km²', items: ['Appenzell Innerrhoden', 'Uri', 'Freiburg'] },

  // Schweizer Küche
  { categoryId: 'kueche-schweiz', questionId: 'kueche-schweiz-o2', ask: 'In welchem Jahr wurde die Schokoladenfirma {x} gegründet?', unit: 'Jahr', items: ['Cailler', 'Suchard', 'Frey', 'Tobler', 'Läderach'] },

  // Kunst und Architektur
  { categoryId: 'kunst-architektur', questionId: 'kunst-architektur-o1', ask: WHEN, unit: 'Jahr', items: ['Kolosseum (Eröffnung)', 'Hagia Sophia (Einweihung)', 'Notre-Dame (Baubeginn)', 'Eiffelturm (Eröffnung)', 'Empire State Building (Eröffnung)'] },
  { categoryId: 'kunst-architektur', questionId: 'kunst-architektur-o2', ask: 'Aus welchem Jahr stammt das Gemälde «{x}»?', unit: 'Jahr', items: ['Die Nachtwache', 'Sternennacht', 'Guernica'] },
  { categoryId: 'kunst-architektur', questionId: 'kunst-architektur-o3', ask: BORN, unit: 'Jahr', items: ['Leonardo da Vinci', 'Pablo Picasso'] },
  { categoryId: 'kunst-architektur', questionId: 'kunst-architektur-o4', ask: BORN, unit: 'Jahr', items: ['Vincent van Gogh'] },
  { categoryId: 'kunst-architektur', questionId: 'kunst-architektur-o5', ask: BUILDING_HEIGHT, unit: 'm', items: ['Schiefer Turm von Pisa', 'Big Ben', 'Kölner Dom', 'Eiffelturm', 'Burj Khalifa'] },
  { categoryId: 'kunst-architektur', questionId: 'kunst-architektur-o6', ask: 'In welchem Jahr wurde dieses Museum eröffnet: {x}?', unit: 'Jahr', items: ['Louvre', 'MoMA'] },
  { categoryId: 'kunst-architektur', questionId: 'kunst-architektur-o7', ask: 'In welchem Jahr war dieser Bau fertig: {x}?', unit: 'Jahr', items: ['Sydney Opera House', 'Guggenheim Bilbao'] },

  // Länder und Hauptstädte
  { categoryId: 'laender-hauptstaedte', questionId: 'laender-hauptstaedte-o3', ask: COUNTRY_AREA, unit: 'km²', items: ['Liechtenstein', 'Island'] },

  // Literatur und Kunst aus der Schweiz
  { categoryId: 'literatur-kunst-schweiz', questionId: 'literatur-kunst-schweiz-o1', ask: BORN, unit: 'Jahr', items: ['Jeremias Gotthelf', 'Gottfried Keller', 'Ferdinand Hodler', 'Paul Klee', 'Alberto Giacometti'] },
  { categoryId: 'literatur-kunst-schweiz', questionId: 'literatur-kunst-schweiz-o2', ask: BORN, unit: 'Jahr', items: ['Le Corbusier', 'Max Frisch', 'Jean Tinguely'] },
  { categoryId: 'literatur-kunst-schweiz', questionId: 'literatur-kunst-schweiz-o3', ask: BORN, unit: 'Jahr', items: ['Johanna Spyri', 'Friedrich Dürrenmatt'] },
  { categoryId: 'literatur-kunst-schweiz', questionId: 'literatur-kunst-schweiz-o4', ask: BOOK, unit: 'Jahr', items: ['Die schwarze Spinne', 'Die Leute von Seldwyla', 'Heidi', 'Homo faber', 'Die Physiker'] },
  { categoryId: 'literatur-kunst-schweiz', questionId: 'literatur-kunst-schweiz-o5', ask: 'Aus welchem Jahr stammt dieses Kunstwerk: {x}?', unit: 'Jahr', items: ['Zwitschermaschine (Klee)', 'Frühstück im Pelz (Oppenheim)', 'Schreitender Mann (Giacometti)', 'Heureka (Tinguely)'] },

  // Literatur der Welt
  { categoryId: 'literatur-welt', questionId: 'literatur-welt-o1', ask: BOOK, unit: 'Jahr', items: ['Don Quijote', 'Robinson Crusoe', 'Moby Dick'] },
  { categoryId: 'literatur-welt', questionId: 'literatur-welt-o2', ask: BOOK, unit: 'Jahr', items: ['Gullivers Reisen', 'Frankenstein', 'Dracula'] },
  { categoryId: 'literatur-welt', questionId: 'literatur-welt-o3', ask: BOOK, unit: 'Jahr', items: ['Der Fänger im Roggen'] },
  { categoryId: 'literatur-welt', questionId: 'literatur-welt-o4', ask: BOOK, unit: 'Jahr', items: ['Die drei Musketiere', 'Alice im Wunderland', 'Der kleine Prinz'] },
  { categoryId: 'literatur-welt', questionId: 'literatur-welt-o5', ask: BOOK, unit: 'Jahr', items: ['Die Verwandlung', 'Der grosse Gatsby'] },
  { categoryId: 'literatur-welt', questionId: 'literatur-welt-o6', ask: BORN, unit: 'Jahr', items: ['William Shakespeare', 'Johann Wolfgang von Goethe'] },

  // Marken
  { categoryId: 'marken-welt', questionId: 'marken-welt-o1', ask: COMPANY, unit: 'Jahr', items: ['Nestlé', 'Ford', 'Disney', 'Ikea'] },
  { categoryId: 'marken-welt', questionId: 'marken-welt-o2', ask: COMPANY, unit: 'Jahr', items: ['Toyota', 'Apple', 'Amazon'] },
  { categoryId: 'marken-welt', questionId: 'marken-welt-o3', ask: COMPANY, unit: 'Jahr', items: ['Nintendo', 'Lego', 'Google'] },
  { categoryId: 'marken-welt', questionId: 'marken-welt-o4', ask: COMPANY, unit: 'Jahr', items: ['Microsoft', 'Netflix', 'Facebook'] },
  { categoryId: 'marken-welt', questionId: 'marken-welt-o5', ask: COMPANY, unit: 'Jahr', items: ['Victorinox', 'Ricola'] },
  { categoryId: 'marken-welt', questionId: 'marken-welt-o6', ask: COMPANY, unit: 'Jahr', items: ['Lamborghini', 'Tesla'] },
  { categoryId: 'marken-welt', questionId: 'marken-welt-o7', ask: COMPANY, unit: 'Jahr', items: ['Louis Vuitton', 'H&M'] },

  // Mathematik
  { categoryId: 'mathe-logik', questionId: 'mathe-logik-o7', ask: BORN, unit: 'Jahr', items: ['Leonhard Euler'] },

  // Meere und Inseln
  { categoryId: 'meere-inseln', questionId: 'meere-inseln-o1', ask: 'Wie viele Quadratkilometer gross ist diese Insel: {x}?', unit: 'km²', items: ['Madagaskar', 'Neuguinea', 'Grönland'] },
  { categoryId: 'meere-inseln', questionId: 'meere-inseln-o3', ask: 'Wie tief ist dieses Meer an der tiefsten Stelle: {x}?', unit: 'm', items: ['Ostsee', 'Schwarzes Meer'] },
  { categoryId: 'meere-inseln', questionId: 'meere-inseln-o5', ask: WHEN, unit: 'Jahr', items: ['Erste Weltumsegelung endet', 'Cook erreicht Hawaii', 'Darwin besucht die Galápagos-Inseln', 'Eröffnung des Panamakanals'] },
  { categoryId: 'meere-inseln', questionId: 'meere-inseln-o6', ask: 'Wie breit ist diese Meerenge an der engsten Stelle: {x}?', unit: 'km', items: ['Strasse von Gibraltar', 'Strasse von Dover'] },
  { categoryId: 'meere-inseln', questionId: 'meere-inseln-o8', ask: 'Wie hoch ist der höchste Punkt dieser Insel: {x}?', unit: 'm', items: ['Island', 'Korsika', 'Teneriffa', 'Hawaii (Big Island)'] },

  // Moderne Schweiz
  { categoryId: 'moderne-schweiz', questionId: 'moderne-schweiz-o1', ask: 'In welchem Jahr entstand das in der Schweiz: {x}?', unit: 'Jahr', items: ['Helvetische Republik', 'Bundesstaat'] },
  { categoryId: 'moderne-schweiz', questionId: 'moderne-schweiz-o2', ask: WHEN, unit: 'Jahr', items: ['Sonderbundskrieg', 'Landesstreik', 'Nein zum EWR'] },
  { categoryId: 'moderne-schweiz', questionId: 'moderne-schweiz-o4', ask: 'In welchem Jahr wurde das in der Schweiz gegründet: {x}?', unit: 'Jahr', items: ['Rotes Kreuz (IKRK)', 'Nationalpark', 'Swissair', 'CERN'] },
  { categoryId: 'moderne-schweiz', questionId: 'moderne-schweiz-o5', ask: 'In welchem Jahr war es endlich so weit: {x}?', unit: 'Jahr', items: ['Frauenstimmrecht in der Waadt', 'Frauenstimmrecht im Bund', 'Frauenstimmrecht in Appenzell I. Rh.'] },
  { categoryId: 'moderne-schweiz', questionId: 'moderne-schweiz-o7', ask: 'In welchem Jahr kam die Schweiz dazu: {x}?', unit: 'Jahr', items: ['Völkerbund', 'EFTA', 'Europarat', 'UNO', 'Schengen-Raum'] },
  { categoryId: 'moderne-schweiz', questionId: 'moderne-schweiz-o8', ask: BORN, unit: 'Jahr', items: ['Guillaume-Henri Dufour', 'Alfred Escher', 'Henri Dunant', 'Henri Guisan', 'Elisabeth Kopp'] },

  // Musik aus der Schweiz
  { categoryId: 'musik-schweiz', questionId: 'musik-schweiz-o1', ask: 'In welchem Jahr gab es dieses Festival zum ersten Mal: {x}?', unit: 'Jahr', items: ['Lucerne Festival', 'Montreux Jazz Festival', 'Paléo', 'Gurtenfestival', 'Verbier Festival'] },
  { categoryId: 'musik-schweiz', questionId: 'musik-schweiz-o2', ask: BORN, unit: 'Jahr', items: ['Mani Matter', 'Polo Hofer', 'Stephan Eicher', 'Luca Hänni'] },
  { categoryId: 'musik-schweiz', questionId: 'musik-schweiz-o3', ask: 'In welchem Jahr sang {x} für die Schweiz am Eurovision Song Contest?', unit: 'Jahr', items: ['Céline Dion', 'Luca Hänni', 'Gjon’s Tears', 'Nemo'] },

  // Musik der Welt
  { categoryId: 'musik-welt', questionId: 'musik-welt-o1', ask: BORN, unit: 'Jahr', items: ['Wolfgang Amadeus Mozart'] },
  { categoryId: 'musik-welt', questionId: 'musik-welt-o2', ask: 'In welchem Jahr wurde diese Band gegründet: {x}?', unit: 'Jahr', items: ['The Beatles', 'Queen', 'U2', 'Metallica', 'Daft Punk'] },
  { categoryId: 'musik-welt', questionId: 'musik-welt-o3', ask: 'In welchem Jahr wurde die Oper «{x}» zum ersten Mal aufgeführt?', unit: 'Jahr', items: ['Die Zauberflöte', 'Aida'] },
  { categoryId: 'musik-welt', questionId: 'musik-welt-o6', ask: 'Seit welchem Jahr gibt es das: {x}?', unit: 'Jahr', items: ['Schallplatte (Grammophon)', 'Kompaktkassette', 'CD', 'Spotify'] },
  { categoryId: 'musik-welt', questionId: 'musik-welt-o7', ask: 'In welchem Jahr gab es dieses Festival zum ersten Mal: {x}?', unit: 'Jahr', items: ['Woodstock', 'Open Air St. Gallen', 'Coachella'] },
  { categoryId: 'musik-welt', questionId: 'musik-welt-o8', ask: BORN, unit: 'Jahr', items: ['Elvis Presley', 'Michael Jackson', 'Billie Eilish'] },

  // Olympia
  { categoryId: 'olympia', questionId: 'olympia-o1', ask: 'In welchem Jahr gab es in {x} zum ersten Mal Olympische Sommerspiele?', unit: 'Jahr', items: ['Athen', 'Stockholm', 'Berlin', 'München', 'Sydney'] },
  { categoryId: 'olympia', questionId: 'olympia-o2', ask: 'In welchem Jahr gab es in {x} zum ersten Mal Olympische Winterspiele?', unit: 'Jahr', items: ['Chamonix', 'St. Moritz', 'Oslo', 'Innsbruck', 'Lillehammer'] },
  { categoryId: 'olympia', questionId: 'olympia-o3', ask: 'Wie viele Meter lang ist diese Laufstrecke: {x}?', unit: 'm', items: ['Marathon'] },
  { categoryId: 'olympia', questionId: 'olympia-o5', ask: 'In welchem Jahr war es bei Olympia so weit: {x}?', unit: 'Jahr', items: ['Gründung des IOC', 'Erste Paralympics', 'Erster Frauenmarathon', 'Erste Jugendspiele'] },

  // Pässe und Tunnel
  { categoryId: 'paesse-tunnel', questionId: 'paesse-tunnel-o1', ask: TUNNEL_LENGTH, unit: 'km', items: ['Seelisbergtunnel', 'Ceneri-Basistunnel', 'Simplontunnel', 'Lötschberg-Basistunnel', 'Gotthard-Basistunnel'] },
  { categoryId: 'paesse-tunnel', questionId: 'paesse-tunnel-o2', ask: TUNNEL_OPENED, unit: 'Jahr', items: ['Gotthard-Eisenbahntunnel', 'Alter Albulatunnel', 'Lötschbergtunnel', 'Gotthard-Strassentunnel', 'Gotthard-Basistunnel'] },
  { categoryId: 'paesse-tunnel', questionId: 'paesse-tunnel-o3', ask: TUNNEL_OPENED, unit: 'Jahr', items: ['Simplontunnel', 'Hauenstein-Basistunnel', 'Gr.-St.-Bernhard-Tunnel', 'Vereinatunnel', 'Ceneri-Basistunnel'] },
  { categoryId: 'paesse-tunnel', questionId: 'paesse-tunnel-o4', ask: PASS, unit: 'm ü. M.', items: ['Brünigpass', 'Klausenpass', 'Gotthardpass', 'Furkapass', 'Nufenenpass'] },
  { categoryId: 'paesse-tunnel', questionId: 'paesse-tunnel-o5', ask: PASS, unit: 'm ü. M.', items: ['Simplonpass', 'Grimselpass', 'Julierpass', 'Flüelapass', 'Umbrailpass'] },
  { categoryId: 'paesse-tunnel', questionId: 'paesse-tunnel-o6', ask: PASS, unit: 'm ü. M.', items: ['Jaunpass', 'Oberalppass', 'Berninapass', 'Grosser St. Bernhard'] },
  { categoryId: 'paesse-tunnel', questionId: 'paesse-tunnel-o7', ask: PASS, unit: 'm ü. M.', items: ['San Bernardino', 'Splügenpass', 'Albulapass'] },
  { categoryId: 'paesse-tunnel', questionId: 'paesse-tunnel-o8', ask: PASS, unit: 'm ü. M.', items: ['Pragelpass', 'Lukmanierpass'] },

  // Physik und Chemie
  { categoryId: 'physik-chemie', questionId: 'physik-chemie-o2', ask: 'Bei wie viel Grad siedet {x}?', unit: '°C', items: ['Quecksilber', 'Eisen'] },
  { categoryId: 'physik-chemie', questionId: 'physik-chemie-o3', ask: 'Bei wie viel Grad schmilzt {x}?', unit: '°C', items: ['Blei', 'Gold', 'Eisen'] },
  { categoryId: 'physik-chemie', questionId: 'physik-chemie-o4', ask: 'In welchem Jahr wurde das veröffentlicht oder nachgewiesen: {x}?', unit: 'Jahr', items: ['Gravitationsgesetz', 'Higgs-Teilchen'] },

  // Politik
  { categoryId: 'politik', questionId: 'politik-o6', ask: 'In welchem Jahr war es in der Schweiz so weit: {x}?', unit: 'Jahr', items: ['Beginn der Zauberformel', 'Erste Bundesrätin gewählt', 'Stimmrechtsalter 18', 'Erste Bundespräsidentin'] },

  // Romandie
  { categoryId: 'romandie', questionId: 'romandie-o1', ask: CANTON_JOINED, unit: 'Jahr', items: ['Waadt', 'Wallis'] },
  { categoryId: 'romandie', questionId: 'romandie-o3', ask: WHEN, unit: 'Jahr', items: ['IOC zieht nach Lausanne'] },
  { categoryId: 'romandie', questionId: 'romandie-o4', ask: LAKE_AREA, unit: 'km²', items: ['Lac de Joux', 'Murtensee', 'Bielersee'] },

  // Seen und Flüsse
  { categoryId: 'seen-fluesse', questionId: 'seen-fluesse-o1', ask: LAKE_AREA, unit: 'km²', items: ['Hallwilersee', 'Walensee', 'Zürichsee', 'Neuenburgersee', 'Genfersee'] },
  { categoryId: 'seen-fluesse', questionId: 'seen-fluesse-o2', ask: LAKE_AREA, unit: 'km²', items: ['Sempachersee', 'Thunersee', 'Vierwaldstättersee', 'Bodensee'] },
  { categoryId: 'seen-fluesse', questionId: 'seen-fluesse-o3', ask: LAKE_AREA, unit: 'km²', items: ['Brienzersee', 'Lago Maggiore'] },
  { categoryId: 'seen-fluesse', questionId: 'seen-fluesse-o4', ask: 'Wie tief ist dieser See an der tiefsten Stelle: {x}?', unit: 'm', items: ['Hallwilersee', 'Zürichsee', 'Thunersee', 'Genfersee', 'Lago Maggiore'] },
  { categoryId: 'seen-fluesse', questionId: 'seen-fluesse-o5', ask: 'Auf welcher Höhe liegt dieser See: {x}?', unit: 'm ü. M.', items: ['Lago Maggiore', 'Zürichsee', 'Thunersee', 'Oeschinensee', 'Lago Bianco'] },
  { categoryId: 'seen-fluesse', questionId: 'seen-fluesse-o6', ask: 'Wie viele Kilometer lang ist dieser Fluss: {x}?', unit: 'km', items: ['Töss', 'Emme', 'Saane', 'Reuss', 'Aare'] },

  // Sport in der Schweiz
  { categoryId: 'sport-schweiz', questionId: 'sport-schweiz-o1', ask: 'In welchem Jahr gab es dafür Olympiagold: {x}?', unit: 'Jahr', items: ['Bernhard Russi, Abfahrt', 'Pirmin Zurbriggen, Abfahrt', 'Marc Rosset, Tennis', 'Nicola Spirig, Triathlon'] },
  { categoryId: 'sport-schweiz', questionId: 'sport-schweiz-o2', ask: WHEN, unit: 'Jahr', items: ['Federer: erster Wimbledon-Sieg', 'Schurter: Olympiagold Mountainbike', 'Bencic: Olympiagold Tennis'] },
  { categoryId: 'sport-schweiz', questionId: 'sport-schweiz-o3', ask: 'In welchem Jahr fand das zum ersten Mal statt: {x}?', unit: 'Jahr', items: ['Unspunnenfest', 'Spengler Cup', 'Lauberhornrennen', 'Tour de Suisse', 'Swiss Indoors Basel'] },
  { categoryId: 'sport-schweiz', questionId: 'sport-schweiz-o4', ask: BORN, unit: 'Jahr', items: ['Bernhard Russi', 'Pirmin Zurbriggen', 'Roger Federer', 'Nino Schurter', 'Marco Odermatt'] },
  { categoryId: 'sport-schweiz', questionId: 'sport-schweiz-o6', ask: BORN, unit: 'Jahr', items: ['Vreni Schneider', 'Martina Hingis', 'Nicola Spirig', 'Lara Gut-Behrami', 'Belinda Bencic'] },

  // Sport der Welt
  { categoryId: 'sport-welt', questionId: 'sport-welt-o1', ask: 'Wie viele Leute pro Team sind gleichzeitig auf dem Feld: {x}?', unit: 'Spieler', items: ['Handball', 'Baseball', 'Rugby Union'] },
  { categoryId: 'sport-welt', questionId: 'sport-welt-o2', ask: 'Wie viele Meter lang ist das: {x}?', unit: 'm', items: ['Volleyballfeld', 'Basketballfeld', 'Handballfeld'] },
  { categoryId: 'sport-welt', questionId: 'sport-welt-o4', ask: 'In welchem Jahr fand das zum ersten Mal statt: {x}?', unit: 'Jahr', items: ['Wimbledon', 'Tour de France', 'Indy 500', 'Super Bowl'] },

  // Sprachen
  { categoryId: 'sprachen-welt', questionId: 'sprachen-welt-o3', ask: WHEN, unit: 'Jahr', items: ['Rosetta-Stein entdeckt', 'Esperanto vorgestellt', 'Rätoromanisch wird Landessprache', 'Rätoromanisch wird Teilamtssprache'] },
  { categoryId: 'sprachen-welt', questionId: 'sprachen-welt-o4', ask: 'Wie viele Buchstaben hat dieses Alphabet: {x}?', unit: 'Buchstaben', items: ['Hebräisch', 'Griechisch', 'Russisch'] },

  // Städte
  { categoryId: 'staedte', questionId: 'staedte-o5', ask: 'Auf welcher Höhe liegt {x}?', unit: 'm ü. M.', items: ['Locarno', 'Zürich', 'Bern', 'Davos', 'St. Moritz'] },

  // Technik und Internet
  { categoryId: 'technik-internet', questionId: 'technik-internet-o1', ask: WHEN, unit: 'Jahr', items: ['Telefon-Patent'] },
  { categoryId: 'technik-internet', questionId: 'technik-internet-o2', ask: COMPANY, unit: 'Jahr', items: ['Instagram'] },
  { categoryId: 'technik-internet', questionId: 'technik-internet-o4', ask: FIRST_TIME, unit: 'Jahr', items: ['Wikipedia', 'YouTube', 'iPhone', 'iPad'] },
  { categoryId: 'technik-internet', questionId: 'technik-internet-o5', ask: 'In welchem Jahr kam diese Software heraus: {x}?', unit: 'Jahr', items: ['Linux', 'Windows XP', 'Android', 'ChatGPT'] },
  { categoryId: 'technik-internet', questionId: 'technik-internet-o6', ask: FIRST_TIME, unit: 'Jahr', items: ['Mikroprozessor Intel 4004', 'IBM PC'] },

  // Verkehr und Bahn
  { categoryId: 'verkehr-bahn', questionId: 'verkehr-bahn-o1', ask: TUNNEL_LENGTH, unit: 'km', items: ['Albulatunnel', 'Gotthard-Strassentunnel'] },
  { categoryId: 'verkehr-bahn', questionId: 'verkehr-bahn-o3', ask: 'In welchem Jahr wurde diese Bahn eröffnet: {x}?', unit: 'Jahr', items: ['Rigi-Bahn', 'Pilatusbahn', 'Gornergratbahn', 'Jungfraubahn bis zum Joch', 'Schilthornbahn'] },
  { categoryId: 'verkehr-bahn', questionId: 'verkehr-bahn-o4', ask: MOUNTAIN, unit: 'm ü. M.', items: ['Klein Matterhorn'] },
  { categoryId: 'verkehr-bahn', questionId: 'verkehr-bahn-o6', ask: 'Auf welcher Höhe liegt der Bahnhof {x}?', unit: 'm ü. M.', items: ['Interlaken Ost', 'Wengen', 'Kleine Scheidegg', 'Eigergletscher', 'Jungfraujoch'] },
  { categoryId: 'verkehr-bahn', questionId: 'verkehr-bahn-o7', ask: 'In welchem Jahr fuhr diese Bahn zum ersten Mal: {x}?', unit: 'Jahr', items: ['Stockton–Darlington', 'Spanisch-Brötli-Bahn', 'Shinkansen', 'Eurostar'] },
  { categoryId: 'verkehr-bahn', questionId: 'verkehr-bahn-o8', ask: WHEN, unit: 'Jahr', items: ['Erste Ballonfahrt mit Menschen', 'Erstflug der Concorde'] },

  // Währungen
  { categoryId: 'waehrungen-welt', questionId: 'waehrungen-welt-o1', ask: 'In welchem Jahr führte {x} den Euro ein?', unit: 'Jahr', items: ['Griechenland', 'Slowenien', 'Estland', 'Litauen', 'Kroatien'] },
  { categoryId: 'waehrungen-welt', questionId: 'waehrungen-welt-o2', ask: 'In welchem Jahr wurde dieses Geld eingeführt: {x}?', unit: 'Jahr', items: ['US-Dollar', 'Schweizer Franken', 'Japanischer Yen', 'Deutsche Mark', 'Euro-Bargeld'] },

  // Wahrzeichen
  { categoryId: 'wahrzeichen-welt', questionId: 'wahrzeichen-welt-o1', ask: BUILDING_HEIGHT, unit: 'm', items: ['Kolosseum', 'Freiheitsstatue (mit Sockel)'] },
  { categoryId: 'wahrzeichen-welt', questionId: 'wahrzeichen-welt-o2', ask: 'In welchem Jahr war dieser Bau fertig: {x}?', unit: 'Jahr', items: ['Brandenburger Tor', 'Freiheitsstatue', 'Burj Khalifa'] },
  { categoryId: 'wahrzeichen-welt', questionId: 'wahrzeichen-welt-o3', ask: BUILDING_HEIGHT, unit: 'm', items: ['Berliner Fernsehturm', 'Taipei 101', 'Tokyo Skytree'] },
  { categoryId: 'wahrzeichen-welt', questionId: 'wahrzeichen-welt-o4', ask: 'In welchem Jahr wurde diese Brücke eröffnet: {x}?', unit: 'Jahr', items: ['Sydney Harbour Bridge', 'Golden Gate Bridge'] },
  { categoryId: 'wahrzeichen-welt', questionId: 'wahrzeichen-welt-o5', ask: MOUNTAIN, unit: 'm ü. M.', items: ['Uluru'] },
  { categoryId: 'wahrzeichen-welt', questionId: 'wahrzeichen-welt-o6', ask: 'In welchem Jahr war diese Kirche fertig: {x}?', unit: 'Jahr', items: ['Basilius-Kathedrale', 'Petersdom', 'Kölner Dom', 'Kathedrale von Brasília'] },

  // Geografie der Welt
  { categoryId: 'welt-geografie', questionId: 'welt-geografie-o4', ask: LAKE_AREA, unit: 'km²', items: ['Baikalsee', 'Viktoriasee'] },

  // Weltgeschichte
  { categoryId: 'weltgeschichte', questionId: 'weltgeschichte-o2', ask: WHEN, unit: 'Jahr', items: ['Schlacht bei Hastings', 'Magna Carta', 'Fall von Konstantinopel', 'Luthers Thesen'] },
  { categoryId: 'weltgeschichte', questionId: 'weltgeschichte-o3', ask: 'In welchem Jahr begann das: {x}?', unit: 'Jahr', items: ['Französische Revolution'] },
  { categoryId: 'weltgeschichte', questionId: 'weltgeschichte-o4', ask: WHEN, unit: 'Jahr', items: ['Börsencrash an der Wall Street', 'Bau der Berliner Mauer', 'Fall der Berliner Mauer'] },
  { categoryId: 'weltgeschichte', questionId: 'weltgeschichte-o5', ask: WHEN, unit: 'Jahr', items: ['Kubakrise'] },
  { categoryId: 'weltgeschichte', questionId: 'weltgeschichte-o6', ask: BORN, unit: 'Jahr', items: ['Napoleon'] },
  { categoryId: 'weltgeschichte', questionId: 'weltgeschichte-o7', ask: WHEN, unit: 'Jahr', items: ['Karl der Grosse wird Kaiser'] },

  // Weltraum
  { categoryId: 'weltraum', questionId: 'weltraum-o1', ask: 'Wie weit ist dieser Planet im Mittel von der Sonne entfernt: {x}?', unit: 'Mio. km', items: ['Erde', 'Mars', 'Jupiter', 'Saturn', 'Neptun'] },
  { categoryId: 'weltraum', questionId: 'weltraum-o2', ask: 'Wie weit ist dieser Planet im Mittel von der Sonne entfernt: {x}?', unit: 'Mio. km', items: ['Merkur', 'Venus'] },
  { categoryId: 'weltraum', questionId: 'weltraum-o4', ask: 'In welchem Jahr flog das ins All: {x}?', unit: 'Jahr', items: ['Voyager 1', 'Hubble-Teleskop'] },
  { categoryId: 'weltraum', questionId: 'weltraum-o5', ask: WHEN, unit: 'Jahr', items: ['Start der Raumstation Mir', 'Erstes ISS-Modul', 'Landung von Curiosity'] },
  { categoryId: 'weltraum', questionId: 'weltraum-o6', ask: 'Wie viele Erdenjahre dauert hier eine Runde um die Sonne: {x}?', unit: 'Jahre', items: ['Jupiter', 'Saturn', 'Neptun'] },

  // Wintersport
  { categoryId: 'wintersport', questionId: 'wintersport-o1', ask: 'In welchem Jahr waren die Olympischen Winterspiele in {x}?', unit: 'Jahr', items: ['Garmisch-Partenkirchen'] },
  { categoryId: 'wintersport', questionId: 'wintersport-o2', ask: 'Auf welcher Höhe liegt der Skiort {x}?', unit: 'm ü. M.', items: ['Arosa'] },
  { categoryId: 'wintersport', questionId: 'wintersport-o4', ask: 'In welchem Jahr waren die Olympischen Winterspiele in {x}?', unit: 'Jahr', items: ['Sarajevo', 'Calgary', 'Albertville', 'Nagano'] },
  { categoryId: 'wintersport', questionId: 'wintersport-o5', ask: BORN, unit: 'Jahr', items: ['Simon Ammann', 'Dario Cologna', 'Mathilde Gremaud'] },
  { categoryId: 'wintersport', questionId: 'wintersport-o6', ask: WHEN, unit: 'Jahr', items: ['Erster Schlepplift in Davos'] },
]
