// Runde «Bluff»: Alle erfinden eine falsche, aber glaubwürdige Antwort. Danach raten alle, welche stimmt.
// Die richtige Antwort steht nicht hier, sondern im Paar der Zuordnungs-Frage (questionId, target).
// Aufgenommen sind nur Paare mit kurzer Antwort (1 bis 4 Wörter) und genau einer richtigen Lösung.

export interface BluffPrompt {
  categoryId: string
  /** Zuordnungs-Frage ohne Bilder, aus der das Paar kommt */
  questionId: string
  /** Frage mit genau einem Platzhalter {x}; sie passt zu jedem Eintrag in `targets` */
  ask: string
  /** Genaue Ziele aus der Zuordnungs-Frage */
  targets: string[]
}

const STANDS_FOR = 'Wofür steht die Abkürzung «{x}»?'
const ROMANSH = 'Was heisst das rätoromanische «{x}» auf Deutsch?'
const DIALECT = 'Was bedeutet «{x}» auf Schweizerdeutsch?'
const MONEY = 'Womit bezahlt man in {x}?'
const SMALL_MONEY = 'Wie heisst das Kleingeld zu dieser Währung: {x}?'
const INVENTOR = 'Wer hat das erfunden: {x}?'
const INVENTION = 'Was hat {x} erfunden?'
const ANIMAL_FAMILY = 'Zu welcher Tierfamilie gehört dieses Tier: {x}?'

export const bluffs: BluffPrompt[] = [
  // Schweizerdeutsch
  { categoryId: 'schweizerdeutsch', questionId: 'schweizerdeutsch-m4', ask: DIALECT, targets: ['Züpfe'] },
  { categoryId: 'schweizerdeutsch', questionId: 'schweizerdeutsch-m5', ask: DIALECT, targets: ['Lismer', 'Tschope'] },
  { categoryId: 'schweizerdeutsch', questionId: 'schweizerdeutsch-m18', ask: DIALECT, targets: ['gäbig', 'zwäg'] },
  { categoryId: 'schweizerdeutsch', questionId: 'schweizerdeutsch-m19', ask: DIALECT, targets: ['Gwunder', 'Gstürm'] },
  { categoryId: 'schweizerdeutsch', questionId: 'schweizerdeutsch-m24', ask: DIALECT, targets: ['Hans was Heiri', 'e Vogel ha'] },

  // Helvetismen
  { categoryId: 'helvetismen', questionId: 'helvetismen-m8', ask: 'Was meint man in der Schweiz mit «{x}»?', targets: ['Fauteuil'] },
  { categoryId: 'helvetismen', questionId: 'helvetismen-m10', ask: 'Was meint man in der Schweiz mit «{x}»?', targets: ['Beige', 'Rayon'] },
  { categoryId: 'helvetismen', questionId: 'helvetismen-m12', ask: 'Wie heisst dieser Schweizer Beruf in Deutschland: {x}?', targets: ['Spengler'] },
  { categoryId: 'helvetismen', questionId: 'helvetismen-m17', ask: 'Was bedeutet «{x}» in einer Schweizer Küche?', targets: ['rüsten'] },

  // Bräuche und Feste
  { categoryId: 'braeuche-feste', questionId: 'braeuche-feste-m9', ask: 'Wie heisst die Stadt {x} während der Fasnacht?', targets: ['Solothurn'] },
  { categoryId: 'braeuche-feste', questionId: 'braeuche-feste-m12', ask: 'Was bedeutet dieses Wort aus dem Brauchtum: {x}?', targets: ['Schnitzelbank', 'Räbeliechtli'] },
  { categoryId: 'braeuche-feste', questionId: 'braeuche-feste-m23', ask: 'Was bedeutet «{x}» an der Basler Fasnacht?', targets: ['Cortège', 'Larve'] },
  { categoryId: 'braeuche-feste', questionId: 'braeuche-feste-m24', ask: 'Was ist in der Westschweiz mit «{x}» gemeint?', targets: ['Désalpe', 'Vendanges', 'Combat de reines'] },

  // Schwingen und Hornussen
  { categoryId: 'sport-schweiz', questionId: 'sport-schweiz-m5', ask: 'Was ist beim Schwingen mit «{x}» gemeint?', targets: ['Brienzer', 'Muni'] },
  { categoryId: 'sport-schweiz', questionId: 'sport-schweiz-m6', ask: 'Was ist beim Hornussen mit «{x}» gemeint?', targets: ['Nouss', 'Bock', 'Stecken', 'Schindel'] },
  { categoryId: 'sport-schweiz', questionId: 'sport-schweiz-m14', ask: 'Was ist beim Schwingen mit «{x}» gemeint?', targets: ['Hosenlupf', 'Gang', 'Zwilch'] },

  // Wintersport
  { categoryId: 'wintersport', questionId: 'wintersport-m9', ask: 'Was ist beim Curling mit «{x}» gemeint?', targets: ['Haus', 'Hammer', 'End', 'Skip'] },
  { categoryId: 'wintersport', questionId: 'wintersport-m10', ask: 'Was ist beim Eishockey mit «{x}» gemeint?', targets: ['Bully', 'Icing'] },
  { categoryId: 'wintersport', questionId: 'wintersport-m16', ask: 'Was ist beim Snowboarden mit «{x}» gemeint?', targets: ['Goofy', 'Regular'] },

  // Golf und Judo
  { categoryId: 'sport-welt', questionId: 'sport-welt-m7', ask: 'Was ist beim Golf mit «{x}» gemeint?', targets: ['Birdie', 'Bogey', 'Eagle'] },
  { categoryId: 'sport-welt', questionId: 'sport-welt-m21', ask: 'Was ist beim Judo mit «{x}» gemeint?', targets: ['Ippon', 'Gi', 'Dan', 'Dojo'] },

  // Essen
  { categoryId: 'afrika', questionId: 'afrika-m13', ask: 'Aus welchem Land kommt das Gericht «{x}»?', targets: ['Koshari', 'Bobotie'] },
  { categoryId: 'essen-welt', questionId: 'essen-welt-m3', ask: 'Aus welchem Land kommt das Gericht «{x}»?', targets: ['Poutine'] },
  { categoryId: 'essen-welt', questionId: 'essen-welt-m7', ask: 'Aus welchem Land kommt der Käse «{x}»?', targets: ['Halloumi', 'Stilton'] },
  { categoryId: 'kueche-schweiz', questionId: 'kueche-schweiz-m9', ask: INVENTION, targets: ['Henri Nestlé', 'Rodolphe Lindt'] },
  { categoryId: 'kueche-schweiz', questionId: 'kueche-schweiz-m16', ask: DIALECT, targets: ['Nidel'] },
  { categoryId: 'kueche-schweiz', questionId: 'kueche-schweiz-m26', ask: 'Was bedeutet dieses Wort von der Alp: {x}?', targets: ['Treichel'] },
  { categoryId: 'kueche-schweiz', questionId: 'kueche-schweiz-m27', ask: 'Was ist das für eine Süssigkeit: {x}?', targets: ['Tirggel', 'Luxemburgerli'] },

  // Italienisch und Rätoromanisch
  { categoryId: 'italianita', questionId: 'italianita-m8', ask: 'Was heisst das italienische «{x}» auf Deutsch?', targets: ['mucca'] },
  { categoryId: 'italianita', questionId: 'italianita-m11', ask: 'Was ist «{x}», eine Spezialität aus dem Tessin?', targets: ['Zincarlin', 'Nocino'] },
  { categoryId: 'italianita', questionId: 'italianita-m12', ask: 'Was ist «{x}», eine Spezialität aus dem Tessin?', targets: ['Luganighe'] },
  { categoryId: 'italianita', questionId: 'italianita-m13', ask: ROMANSH, targets: ['allegra', 'grazia fitg'] },
  { categoryId: 'italianita', questionId: 'italianita-m14', ask: ROMANSH, targets: ['buna saira', 'a revair'] },
  { categoryId: 'italianita', questionId: 'italianita-m16', ask: 'Wie heisst {x} auf Rätoromanisch?', targets: ['Chur', 'Davos', 'Disentis', 'Ilanz'] },
  { categoryId: 'italianita', questionId: 'italianita-m17', ask: 'Wie heisst {x} auf Rätoromanisch?', targets: ['St. Moritz'] },
  { categoryId: 'italianita', questionId: 'italianita-m18', ask: ROMANSH, targets: ['aua', 'paun', 'chasa'] },
  { categoryId: 'italianita', questionId: 'italianita-m21', ask: 'Wie heisst {x} auf Italienisch?', targets: ['Schaffhausen', 'Chur'] },
  { categoryId: 'italianita', questionId: 'italianita-m22', ask: 'Wie heisst der Kanton {x} auf Italienisch?', targets: ['Solothurn', 'Aargau', 'Graubünden'] },
  { categoryId: 'italianita', questionId: 'italianita-m23', ask: 'Was ist das auf Deutsch: {x}?', targets: ['Cervino', 'Lago Maggiore'] },

  // Romandie
  { categoryId: 'romandie', questionId: 'romandie-m19', ask: 'Wie heisst der Kanton {x} auf Französisch?', targets: ['Graubünden', 'Aargau'] },
  { categoryId: 'romandie', questionId: 'romandie-m20', ask: 'Wie heisst {x} auf Französisch?', targets: ['Solothurn', 'Chur'] },

  // Pässe
  { categoryId: 'paesse-tunnel', questionId: 'paesse-tunnel-m9', ask: 'Wie heisst der {x} auf Italienisch?', targets: ['Simplonpass', 'Nufenenpass', 'Lukmanierpass'] },
  { categoryId: 'paesse-tunnel', questionId: 'paesse-tunnel-m10', ask: 'Welche besondere Rolle spielte der {x} einmal?', targets: ['Furkapass'] },

  // Sprachen
  { categoryId: 'sprachen-welt', questionId: 'sprachen-welt-m9', ask: 'In welcher Sprache heisst «{x}» Danke?', targets: ['Kiitos', 'Köszönöm', 'Efcharistó', 'Dziękuję'] },
  { categoryId: 'sprachen-welt', questionId: 'sprachen-welt-m13', ask: 'Welche Sprache schreibt man mit der Schrift «{x}»?', targets: ['Hangul'] },
  { categoryId: 'sprachen-welt', questionId: 'sprachen-welt-m20', ask: 'Aus welcher Sprache stammt unser Wort «{x}»?', targets: ['Ski', 'Joghurt'] },
  { categoryId: 'sprachen-welt', questionId: 'sprachen-welt-m21', ask: 'Aus welcher Sprache stammt unser Wort «{x}»?', targets: ['Tomate', 'Kajak', 'Algebra', 'Safari'] },

  // Sagen und Mythen
  { categoryId: 'mythen-religionen', questionId: 'mythen-religionen-m6', ask: 'Wie hiess die griechische Gottheit {x} bei den Römern?', targets: ['Hephaistos', 'Demeter', 'Dionysos', 'Artemis'] },
  { categoryId: 'mythen-religionen', questionId: 'mythen-religionen-m8', ask: 'Was ist «{x}» in der nordischen Sagenwelt?', targets: ['Sleipnir', 'Mjölnir', 'Yggdrasil'] },
  { categoryId: 'mythen-religionen', questionId: 'mythen-religionen-m9', ask: 'Was ist «{x}» in der nordischen Sagenwelt?', targets: ['Midgard', 'Jötunheim', 'Asgard'] },
  { categoryId: 'mythen-religionen', questionId: 'mythen-religionen-m11', ask: 'Welches Tier steht für die ägyptische Gottheit {x}?', targets: ['Sobek', 'Bastet', 'Horus', 'Anubis'] },
  { categoryId: 'mythen-religionen', questionId: 'mythen-religionen-m13', ask: 'Wofür war die römische Gottheit {x} zuständig?', targets: ['Janus', 'Vesta'] },
  { categoryId: 'mythen-religionen', questionId: 'mythen-religionen-m15', ask: 'Was stimmt über dieses Fabelwesen: {x}?', targets: ['Kerberos', 'Zyklop'] },
  { categoryId: 'mythen-religionen', questionId: 'mythen-religionen-m16', ask: 'Was ist das Problem dieser Sagenfigur: {x}?', targets: ['Midas', 'Sisyphos', 'Narziss'] },

  // Tiere der Alpen
  { categoryId: 'tiere-alpen', questionId: 'tiere-alpen-m9', ask: 'Wie sagt man in der Jägersprache zu «{x}»?', targets: ['Fuchs: Schwanz', 'Hase: Ohren', 'Wildschwein: Haut', 'Hirsch: Schwanz'] },
  { categoryId: 'tiere-alpen', questionId: 'tiere-alpen-m10', ask: 'Was ist das Besondere an diesem Tier: {x}?', targets: ['Wasseramsel', 'Alpensalamander'] },
  { categoryId: 'tiere-alpen', questionId: 'tiere-alpen-m12', ask: 'Wovon lebt dieses Tier vor allem: {x}?', targets: ['Bartgeier'] },
  { categoryId: 'tiere-alpen', questionId: 'tiere-alpen-m15', ask: ANIMAL_FAMILY, targets: ['Murmeltier'] },
  { categoryId: 'tiere-alpen', questionId: 'tiere-alpen-m17', ask: 'Zu welcher Tierart gehört die Schweizer Rasse «{x}»?', targets: ['Freiberger', 'Simmentaler', 'Saanen'] },
  { categoryId: 'tiere-alpen', questionId: 'tiere-alpen-m19', ask: 'Wie heisst das Weibchen bei diesem Tier: {x}?', targets: ['Wildschwein', 'Fuchs', 'Steinbock'] },
  { categoryId: 'tiere-alpen', questionId: 'tiere-alpen-m20', ask: 'Wie heisst das Männchen bei diesem Tier: {x}?', targets: ['Wildschwein', 'Feldhase'] },
  { categoryId: 'tiere-alpen', questionId: 'tiere-alpen-m21', ask: 'Wie nennt man die Behausung von diesem Tier: {x}?', targets: ['Steinadler', 'Wildschwein', 'Biber'] },
  { categoryId: 'tiere-alpen', questionId: 'tiere-alpen-m25', ask: ANIMAL_FAMILY, targets: ['Dachs'] },

  // Tiere der Welt
  { categoryId: 'tiere-welt', questionId: 'tiere-welt-m13', ask: 'Welchen besonderen Sinn hat dieses Tier: {x}?', targets: ['Hai'] },
  { categoryId: 'tiere-welt', questionId: 'tiere-welt-m16', ask: 'Was ist beim Nachwuchs von diesem Tier speziell: {x}?', targets: ['Seepferdchen'] },
  { categoryId: 'tiere-welt', questionId: 'tiere-welt-m21', ask: 'Von welchem wilden Tier stammt dieses Haustier ab: {x}?', targets: ['Haushuhn', 'Hauskatze'] },

  // Pflanzen
  { categoryId: 'pflanzen', questionId: 'pflanzen-m9', ask: 'Was ist ein «{x}»?', targets: ['Plenterwald'] },
  { categoryId: 'pflanzen', questionId: 'pflanzen-m19', ask: 'Wie lautet der andere Name für diese Pflanze: {x}?', targets: ['Arve', 'Eberesche', 'Schlehe'] },
  { categoryId: 'pflanzen', questionId: 'pflanzen-m20', ask: 'Welche Art Frucht ist das botanisch gesehen: {x}?', targets: ['Erdbeere', 'Tomate', 'Erdnuss'] },
  { categoryId: 'pflanzen', questionId: 'pflanzen-m24', ask: 'Was ist das in der Natur genau: {x}?', targets: ['Flechte'] },

  // Musik
  { categoryId: 'musik-schweiz', questionId: 'musik-schweiz-m1', ask: 'Was für ein Instrument ist das: {x}?', targets: ['Hackbrett', 'Schwyzerörgeli'] },
  { categoryId: 'musik-schweiz', questionId: 'musik-schweiz-m18', ask: 'Mit welchem Lied war {x} am Eurovision Song Contest?', targets: ['Luca Hänni', 'Nemo'] },
  { categoryId: 'musik-schweiz', questionId: 'musik-schweiz-m22', ask: 'Was ist in der Volksmusik ein «{x}»?', targets: ['Kuhreihen'] },

  // Marken und Erfindungen
  { categoryId: 'marken-welt', questionId: 'marken-welt-m20', ask: 'Womit hat die Firma {x} ganz am Anfang Geld verdient?', targets: ['Nintendo', 'Nokia', 'Toyota', 'Lego'] },
  { categoryId: 'erfindungen', questionId: 'erfindungen-m1', ask: INVENTOR, targets: ['Klettverschluss', 'Cellophan', 'Milchschokolade'] },
  { categoryId: 'erfindungen', questionId: 'erfindungen-m9', ask: 'Wer steckt hinter dem Schweizer Produkt «{x}»?', targets: ['Rivella', 'Ovomaltine'] },
  { categoryId: 'erfindungen', questionId: 'erfindungen-m11', ask: INVENTOR, targets: ['Sparschäler Rex', 'Kugelschreiber', 'Reissverschluss (modern)'] },
  { categoryId: 'verkehr-bahn', questionId: 'verkehr-bahn-m22', ask: INVENTION, targets: ['Niklaus Riggenbach'] },

  // Entdecker
  { categoryId: 'entdecker', questionId: 'entdecker-m16', ask: 'Mit welchem Gefährt wurde {x} berühmt?', targets: ['Thor Heyerdahl', 'Jacques Cousteau', 'Juri Gagarin'] },
  { categoryId: 'entdecker', questionId: 'entdecker-m25', ask: 'Wofür ist {x} aus der Schweiz bekannt?', targets: ['Johann Ludwig Burckhardt', 'Jacques Piccard'] },

  // Technik
  { categoryId: 'technik-internet', questionId: 'technik-internet-m1', ask: STANDS_FOR, targets: ['USB', 'HTML'] },
  { categoryId: 'technik-internet', questionId: 'technik-internet-m2', ask: STANDS_FOR, targets: ['PDF', 'URL', 'GPS'] },
  { categoryId: 'technik-internet', questionId: 'technik-internet-m3', ask: STANDS_FOR, targets: ['SMS', 'LED'] },

  // Alte Eidgenossenschaft
  { categoryId: 'alte-eidgenossenschaft', questionId: 'alte-eidgenossenschaft-m11', ask: 'Was bedeutete früher in der Schweiz «{x}»?', targets: ['Reisläufer', 'Tagsatzung', 'Landvogt'] },

  // Körper
  { categoryId: 'biologie-koerper', questionId: 'biologie-koerper-m4', ask: 'Wo im Körper sitzt der Knochen «{x}»?', targets: ['Steigbügel'] },
  { categoryId: 'biologie-koerper', questionId: 'biologie-koerper-m13', ask: 'Wo im Körper entsteht das Hormon {x}?', targets: ['Melatonin', 'Adrenalin'] },
  { categoryId: 'biologie-koerper', questionId: 'biologie-koerper-m16', ask: 'Um welchen Körperteil geht es bei «{x}»?', targets: ['Ophthalmologie', 'Dermatologie'] },

  // Währungen
  { categoryId: 'waehrungen-welt', questionId: 'waehrungen-welt-m7', ask: MONEY, targets: ['Malaysia', 'Vietnam', 'Indonesien'] },
  { categoryId: 'waehrungen-welt', questionId: 'waehrungen-welt-m8', ask: MONEY, targets: ['Nigeria'] },
  { categoryId: 'waehrungen-welt', questionId: 'waehrungen-welt-m23', ask: SMALL_MONEY, targets: ['Indische Rupie'] },
  { categoryId: 'waehrungen-welt', questionId: 'waehrungen-welt-m24', ask: SMALL_MONEY, targets: ['Thailändischer Baht', 'Polnischer Zloty', 'Schwedische Krone'] },
  { categoryId: 'amerika', questionId: 'amerika-m11', ask: MONEY, targets: ['Guatemala', 'Peru'] },
  { categoryId: 'europa', questionId: 'europa-m14', ask: MONEY, targets: ['Ungarn', 'Rumänien'] },

  // Übernamen
  { categoryId: 'amerika', questionId: 'amerika-m15', ask: 'Welche Stadt hat den Übernamen «{x}»?', targets: ['Big Easy', 'Windy City'] },
  { categoryId: 'fussball', questionId: 'fussball-m19', ask: 'Welchen Übernamen hat das Fussball-Nationalteam von {x}?', targets: ['Italien', 'Frankreich', 'Brasilien'] },

  // Dies und das
  { categoryId: 'physik-chemie', questionId: 'physik-chemie-m15', ask: 'Wie heisst es, wenn ein Stoff von {x} wechselt?', targets: ['fest zu gasförmig'] },
  { categoryId: 'mathe-logik', questionId: 'mathe-logik-m20', ask: 'Was ist in der Logik ein «{x}»?', targets: ['Axiom'] },
  { categoryId: 'meere-inseln', questionId: 'meere-inseln-m15', ask: 'Was ist an diesem Meer einmalig: {x}?', targets: ['Sargassosee'] },
  { categoryId: 'literatur-kunst-schweiz', questionId: 'literatur-kunst-schweiz-m19', ask: 'Welchen Beruf hatte {x} neben dem Schreiben?', targets: ['Max Frisch', 'Gottfried Keller'] },
  { categoryId: 'literatur-kunst-schweiz', questionId: 'literatur-kunst-schweiz-m23', ask: 'Was hat der Schweizer Gestalter {x} entworfen?', targets: ['Hans Hilfiker', 'Max Miedinger'] },
]
