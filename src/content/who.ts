// Runde «Wer von uns?»: Alle stimmen für eine Person aus der Gruppe.
// Regeln für neue Sätze: freundlich, für jede Person passend, höchstens 75 Zeichen.
// Tabu: Aussehen, Gewicht, Geldsorgen, Alkohol, Religion, Politik, Herkunft, Krankheit.

export const whoPrompts: string[] = [
  // Alltag
  'Wer von uns sucht das Handy, während es in der Hand liegt?',
  'Wer von uns stellt fünf Wecker und verschläft trotzdem?',
  'Wer von uns redet mit Pflanzen und wartet auf eine Antwort?',
  'Wer von uns baut ein Regal ohne Anleitung und hat Schrauben übrig?',
  'Wer von uns liest bei einem Buch zuerst die letzte Seite?',
  'Wer von uns hat die grösste Sammlung einzelner Socken?',
  'Wer von uns klopft auf die Fernbedienung, statt Batterien zu kaufen?',
  'Wer von uns gibt dem Staubsaugerroboter einen Namen?',
  'Wer von uns gibt unter der Dusche ganze Konzerte?',
  'Wer von uns winkt zurück, obwohl jemand anderes gemeint war?',
  'Wer von uns drückt bei der Tür, auf der «Ziehen» steht?',
  'Wer von uns lacht schon, bevor der eigene Witz fertig ist?',
  'Wer von uns findet die beste Ausrede, um nicht aufzuräumen?',
  'Wer von uns geht Milch kaufen und kommt ohne Milch heim?',
  'Wer von uns bekommt von jeder Katze im Quartier Besuch?',
  'Wer von uns erfindet Wörter und benutzt sie dann ernsthaft?',
  'Wer von uns bliebe bei einem Stromausfall am ruhigsten?',
  'Wer von uns hat für jeden Notfall das Richtige im Rucksack?',
  'Wer von uns würde eine Zeitmaschine für ein Mittagsschläfchen nutzen?',
  'Wer von uns würde Ausserirdische spontan zum Znacht einladen?',
  'Wer von uns könnte keinen einzigen Tag lang schweigen?',

  // Unterwegs
  'Wer von uns packt für ein Wochenende wie für eine Weltreise?',
  'Wer von uns steht vier Stunden zu früh am Flughafen?',
  'Wer von uns verläuft sich sogar mit dem Navi in der Hand?',
  'Wer von uns findet in jeder fremden Stadt zuerst die Bäckerei?',
  'Wer von uns bestellt in den Ferien mit Händen und Füssen?',
  'Wer von uns bringt aus den Ferien immer Steine und Muscheln heim?',
  'Wer von uns macht 200 Fotos vom selben Sonnenuntergang?',
  'Wer von uns käme auf einer einsamen Insel am besten zurecht?',

  // Essen
  'Wer von uns will keine Pommes und isst dann die der anderen?',
  'Wer von uns würde das Dessert vor der Vorspeise bestellen?',
  'Wer von uns schafft es, sogar Wasser anbrennen zu lassen?',
  'Wer von uns fotografiert das Essen, bis es kalt ist?',
  'Wer von uns isst Pizza mit Messer und Gabel?',
  'Wer von uns würde in einer Kochshow das grösste Chaos anrichten?',
  'Wer von uns überlegt vor der Speisekarte am längsten?',

  // Handy und Filme
  'Wer von uns hat immer nur noch drei Prozent Akku?',
  'Wer von uns schickt Sprachnachrichten in Podcast-Länge?',
  'Wer von uns schreibt «bin gleich da» und sitzt noch daheim?',
  'Wer von uns antwortet nach drei Tagen mit einem einzigen Emoji?',
  'Wer von uns hat 4000 ungelesene Mails und bleibt ganz ruhig?',
  'Wer von uns schickt Nachrichten am ehesten in den falschen Chat?',
  'Wer von uns redet im Videoanruf minutenlang mit Mikrofon aus?',
  'Wer von uns verrät bei jedem Film aus Versehen das Ende?',
  'Wer von uns schaut eine ganze Serie an einem Wochenende?',

  // Schule und Arbeit
  'Wer von uns hat die Hausaufgaben am häufigsten im Bus gemacht?',
  'Wer von uns stellt kurz vor der Pause noch eine lange Frage?',
  'Wer von uns schreibt eine To-do-Liste und verlegt sie sofort?',
  'Wer von uns leiht einen Kugelschreiber aus und behält ihn für immer?',
  'Wer von uns könnte ohne Vorbereitung einen Vortrag halten?',
  'Wer von uns hätte als Lehrperson die lustigste Klasse?',

  // Sport und Spiel
  'Wer von uns kauft die ganze Ausrüstung und macht den Sport einmal?',
  'Wer von uns verlangt beim Minigolf den Videobeweis?',
  'Wer von uns gibt vom Sofa aus die besten Trainertipps?',
  'Wer von uns macht beim Volkslauf nur wegen der Verpflegung mit?',
  'Wer von uns erklärt Spielregeln so, dass sie niemand versteht?',
  'Wer von uns drückt im Escape-Room zuerst den falschen Knopf?',

  // Party
  'Wer von uns steht an jeder Party am längsten in der Küche?',
  'Wer von uns übernimmt an der Party ungefragt die Musik?',
  'Wer von uns sagt Tschüss und redet dann noch eine Stunde?',
  'Wer von uns singt Karaoke, ohne den Text zu kennen?',
  'Wer von uns tanzt als Erstes, wenn alle noch am Rand stehen?',
  'Wer von uns plant eine Überraschung und verrät sie dann selber?',
  'Wer von uns redet an der Party am liebsten mit dem Hund?',

  // Schweiz: Zug, Stadt und Haus
  'Wer von uns würde mit dem GA für ein Gelato bis Chiasso fahren?',
  'Wer von uns schläft im Zug ein und erwacht erst in Romanshorn?',
  'Wer von uns wird nervös, wenn der Zug zwei Minuten zu spät ist?',
  'Wer von uns könnte das Horn vom Postauto perfekt nachsingen?',
  'Wer von uns diskutiert laut mit dem Billettautomaten?',
  'Wer von uns fährt im Kreisel drei Runden, bis die Ausfahrt passt?',
  'Wer von uns schreibt den nettesten Zettel in die Waschküche?',
  'Wer von uns bündelt das Altpapier am schönsten?',
  'Wer von uns kauft im Brocki Dinge, die niemand braucht?',
  'Wer von uns steht am Sonntag vor dem geschlossenen Laden?',
  'Wer von uns hätte am 1. August die schönste Rede bereit?',
  'Wer von uns kann mehr als eine Strophe der Landeshymne?',

  // Schweiz: Essen und Spielen
  'Wer von uns verliert beim Fondue das erste Brotstück?',
  'Wer von uns brätelt den Cervelat, bis er ganz schwarz ist?',
  'Wer von uns streut zuerst Aromat und probiert erst dann?',
  'Wer von uns bringt am ehesten allen Gipfeli zum Znüni mit?',
  'Wer von uns hat bestimmt ein geheimes Schoggi-Versteck?',
  'Wer von uns verrät beim Jassen mit dem Gesicht die Karten?',

  // Schweiz: Berge und Wasser
  'Wer von uns trägt den Raclette-Ofen bis auf den Gipfel?',
  'Wer von uns nimmt lieber das Bähnli als den Wanderweg?',
  'Wer von uns grüsst auf dem Wanderweg wirklich alle?',
  'Wer von uns macht auf der Weide den grössten Bogen um die Kühe?',
  'Wer von uns jodelt auf dem Gipfel, bis das Echo aufgibt?',
  'Wer von uns käme mit Flipflops auf den Säntis?',
  'Wer von uns fährt Schlitten wie am Lauberhorn?',
  'Wer von uns springt auch im Oktober noch in die Aare?',
  'Wer von uns verspricht «nur noch eine Kurve» bis zum Gipfel?',
  'Wer von uns fragt nach zehn Minuten Wandern nach dem Picknick?',
]
