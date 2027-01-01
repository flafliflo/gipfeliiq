# gipfeliIQ

Das Wissensspiel aus der Schweiz im Browser: allein trainieren oder mit Freunden live in einem Raum spielen.
62 Kategorien mit je rund 30 Fragen: etwa 40 % zur Schweiz, der Rest Weltwissen
(Kontinente, Flaggen, Geschichte, Wissenschaft, Sport, Musik, Film, Mythen, Währungen …). Schweizer Schreibweise.
Mit Bildfragen: Wahrzeichen, Schweizer Orte und Tiere auf Fotos erkennen, Länder-Umrisse und Emoji-Rätsel.

**Spielen:** https://flafliflo.github.io/gipfeliiq/

## So funktioniert es

1. **Anmelden mit Namen:** Name und Farbe wählen, kein Passwort, keine E-Mail.
   Der Name bleibt im Browser gespeichert.
2. **Raum erstellen:** Du bekommst einen Code aus 4 Buchstaben (z. B. `KWPT`) und einen Einladungslink.
   Als Host wählst du die Kategorien („Bunter Mix“, „Meine Favoriten“ oder einzeln),
   die Anzahl Fragen, die Zeit pro Frage (20–60 s) und die Spielart:
   - **Alle gleichzeitig:** alle beantworten dieselbe Frage, danach sieht jeder, was die anderen geantwortet haben
     (Tabelle bzw. alle Tipps auf der Karte).
   - **Abwechselnd:** pro Frage ist eine Person dran, alle gleich oft (3, 5 oder 8 Fragen pro Person).
     Die anderen schauen live zu und tippen in der ersten Hälfte der Zeit, ob die Antwort stimmt (+25 Punkte).
     Als gelöst gilt eine Frage ab 50 Grundpunkten.
3. **Beitreten:** Freunde geben den Code ein oder öffnen den Link. Nach jeder Frage gibt es die Live-Rangliste,
   am Schluss ein Podest. Danach startet der Host eine neue Runde oder wählt im selben Raum andere Kategorien.
4. **Allein trainieren:** Jede Kategorie als 10-Fragen-Runde, Bestwerte bleiben gespeichert.
   Oft gespielte Kategorien stehen zuoberst und sind in neuen Räumen schon ausgewählt.

## Fragetypen

| Typ | Was du machst | Punkte |
| --- | --- | --- |
| **Zuordnen** | 4 Paare bilden, eine Antwort ist ein Köder. Ein Tipp setzt die Antwort ins markierte Feld, auch ziehen oder Tastatur gehen. Auch mit Bildern (Fotos, Umrisse, Emojis). | 25 pro richtiges Paar |
| **Karte** | „Wo liegt «Bellinzona»?“ – Ort auf der Schweizer Karte oder der Weltkarte antippen. Zoomen mit +/−, Mausrad oder zwei Fingern, verschieben durch Ziehen. | 100 bei Volltreffer, 0 ab 150 km (Welt: ab 2000 km) |
| **Reihenfolge** | 5 Einträge sortieren (Höhe, Jahr, Grösse …). | 100 ohne Verschiebung, 60 bei einer, 20 bei zwei, sonst 0 |

Die Idee stammt vom Zuordnungs-Quiz [matchiq.de](https://matchiq.de/). gipfeliIQ ist ein eigenes Produkt
mit eigenem Design, eigenen Texten und Schweizer Inhalten. Analyse: [docs/research](docs/research/).

## Multiplayer einrichten (Supabase, gratis)

Ohne Supabase funktioniert der Multiplayer nur zwischen Tabs im selben Browser (zum Testen).
Für echte Räume über das Internet braucht es ein kostenloses Supabase-Projekt. Entscheid und Gründe:
[ADR 0001](docs/decisions/0001-multiplayer-mit-supabase-realtime.md).

**Schritt für Schritt:**

1. Auf https://supabase.com auf **Start your project** klicken und mit GitHub anmelden.
2. **New project** → Name `gipfeliiq`, ein Datenbank-Passwort generieren lassen (brauchst du nicht mehr),
   Region in Europa (z. B. **Central EU (Frankfurt)**) → **Create new project**. Kurz warten.
3. Links unten auf **Project Settings** (Zahnrad) → **Data API** (oder **API**):
   **Project URL** kopieren (sieht aus wie `https://abcd1234.supabase.co`).
4. Unter **API Keys** den **anon / public** Key kopieren (oder den *publishable* Key), **nicht** `service_role`
   bzw. *secret*. Dieser Key darf öffentlich sein; er steckt sowieso im Browser-Code.
5. Auf GitHub im Repo: **Settings** → **Secrets and variables** → **Actions** → Reiter **Variables**
   → **New repository variable**:
   - Name `VITE_SUPABASE_URL`, Wert = Project URL
   - Name `VITE_SUPABASE_ANON_KEY`, Wert = anon Key
6. **Actions** → **CI und Deploy** → **Run workflow**. Nach 1–2 Minuten ist die Seite mit Online-Räumen live.

Lokal: Datei `.env.local` im Projektordner mit denselben zwei Zeilen
(`VITE_SUPABASE_URL=…` und `VITE_SUPABASE_ANON_KEY=…`), dann `npm run dev`. Die Datei wird nicht committet.

Supabase pausiert ein Gratis-Projekt nach 7 Tagen ohne Nutzung. Dann im Supabase-Dashboard auf **Restore** klicken.

## Entwickeln

```bash
npm install
npm run dev          # Dev-Server: http://localhost:5173/gipfeliiq/
npm test             # Vitest (Logik, Inhalte, Komponenten)
npm run test:watch   # Tests im Watch-Modus (TDD)
npm run lint         # oxlint
npm run typecheck    # TypeScript
npm run build        # Statischer Build nach dist/
```

## Aufbau

```
src/
  domain/       Reine Logik: Zuordnen, Reihenfolge, Geo, Zufall, Raum-Zustand (roomReducer), Fragenauswahl
  multiplayer/  RoomSession + Transporte (Supabase, BroadcastChannel, In-Memory für Tests), Name/Farbe
  content/      Kategorien in categories/*.ts, Karten (Schweiz, Welt)
  storage/      Bestwerte (localStorage / In-Memory)
  ui/           Login, Startseite, Raum (Lobby, Frage, Rangliste, Podest), Training, drei Fragetypen
  main.tsx      Einstieg, liest den Raumcode aus dem Link
  Root.tsx      Startseite mit kleinem Katalog, lädt das Spiel bei Leerlauf oder direkt bei Bedarf
  game.tsx      Lädt Fragen und Karten, wählt Transport, Zufall und Speicher
  App.tsx       Anmeldung und Spielablauf
docs/           Analyse, Design-Spezifikation, Entscheide (ADR)
```

**Warum so?**

- **Host steuert den Raum:** Der Browser des Hosts rechnet den Spielstand (reine Funktion `roomReducer`)
  und schickt ihn an alle. Gäste schicken nur ihre Punkte und wiederholen das, bis der Host sie bestätigt. So braucht es keinen eigenen Server.
  Der Host vertraut den Punkten der Gäste. Für ein Spiel unter Freunden reicht das, für Wettbewerbe nicht.
- **Transport als Schnittstelle:** Die App kennt nur `RoomTransport`. Supabase, BroadcastChannel und der
  Test-Transport sind austauschbar, darum lässt sich der Multiplayer ohne Internet testen.
- **Zufall und Zeit werden injiziert:** Tests laufen immer gleich.
- **Kein Kartendienst:** Die Karten sind SVGs; Distanzen per Haversine-Formel. Die Weltkarte stammt aus
  Natural Earth (gemeinfrei, Paket `world-atlas`) und wird mit `node scripts/build-world.mjs` einmal in
  `src/content/world.ts` umgewandelt. So braucht das Spiel zur Laufzeit keine Kartenbibliothek.
  Die Länder-Umrisse für Bildfragen kommen aus derselben Quelle (`node scripts/build-shapes.mjs`).
  Länder mit umstrittenen Grenzen in den Daten sind bei den Umrissen bewusst weggelassen.
- **Fotos nur mit freier Lizenz:** Die Fotos stammen von Wikimedia Commons (CC0, gemeinfrei, CC BY, CC BY-SA).
  `node scripts/build-photos.mjs` nimmt das Hauptbild des deutschen Wikipedia-Artikels, prüft die Lizenz und
  schreibt Urheber und Lizenz nach `src/content/photos.ts`. Die Bilder liegen nicht im Repo, sondern werden
  direkt von Wikimedia geladen (dabei sieht Wikimedia die IP-Adresse der Spielenden). Unter jedem Foto stehen
  Urheber und Lizenz, der Link zur Quelle erscheint nach dem Prüfen (der Dateiname verrät oft die Lösung).
  Nach jedem Lauf alle Fotos ansehen: Hauptbilder sind manchmal Zeichnungen oder Pläne.
- **Startseite:** Neue Besucher sehen zuerst eine Startseite (`src/ui/Landing.tsx`): Bergkamm mit aufgehender Sonne,
  ein Beispiel, das die Fragetypen selbst vorspielt, Kategorien-Laufband und Zahlen. Mit Einladungslink geht es
  direkt zur Anmeldung. Bei «Bewegung reduzieren» im System stehen alle Animationen still.
- **Ladeseite:** steht direkt in `index.html` (Logo, Bergkamm), damit sie sofort erscheint, solange das Spiel lädt.

## Gestaltung: Alpennacht

Dunkles Nachtblau mit Sternen, ein Bergkamm am unteren Rand, Gletscher-Türkis für Aktionen und
Gipfeli-Gold für Punkte und Sieger. Überschriften in Bricolage Grotesque, Text in Figtree.
Bewegung nur dort, wo etwas passiert (Timer, Punkte, Podest); `prefers-reduced-motion` wird respektiert.
Kein Schweizerkreuz im Logo (Wappenschutzgesetz).

## Neue Fragen hinzufügen

Jede Kategorie ist eine Datei in `src/content/categories/` (Vorlage: `_example.md`, Typen in
`src/content/types.ts`). Neue Dateien werden automatisch geladen. Nach Änderungen an Kategorien
oder Fragen mit Node 24 `npm run catalog` ausführen und `src/content/catalog.ts` mit einchecken.
So kennt die Startseite Namen, Symbole und Fragenzahlen, bevor das Spiel geladen ist.
Der Test `src/content/__tests__/categories.test.ts` prüft alles (mind. 25 Fragen, 4 Paare + Köder,
eindeutige Werte, Koordinaten innerhalb der Karte, keine „ß“). Für Orte auf der Weltkarte
`map: 'world'` setzen.

Die Fragen wurden mit KI geschrieben und mit KI geprüft. Rund 1000 Fakten sind mit Quellen verglichen,
der Rest ist nur aus dem Gedächtnis der KI geprüft.
Fehler bitte als Issue melden.

## Allein spielen

- **Tagestour** – Jeden Schweizer Kalendertag warten zehn neue Fragen auf dich. Jede Antwort zählt sofort. Schliesse die Tour täglich ab, um deine Serie zu verlängern.
- **Gipfelsturm** – Du startest mit drei Leben. Unter 50 Punkten verlierst du eines. Wie viele Fragen löst du?
- **Blitz** – Sammle in 90 Sekunden möglichst viele Punkte. Beim Lesen der Auflösung pausiert die Uhr.
- **Fehler üben** – Wiederhole bis zu zehn der ältesten offenen Fragen. Mit 100 Punkten (Karten ab 90) verschwindet die Frage aus der Liste.

Der Browser speichert Fortschritt, Bestwerte und bis zu 200 offene Fragen lokal. Auch Fehler aus dem Kategorietraining zählen.

## Höhenmeter und Abzeichen

Unter «Dein Weg» steigst du vom Lago Maggiore (193 m) bis zur Dufourspitze (4'634 m). Je 10 Punkte aus geprüften Soloantworten bringen dir einen Höhenmeter. Restpunkte zählen über Runden hinweg, auch nach einem Abbruch. Nach dem Gipfel sammelst du weiter Höhenmeter. Für Serien, fehlerfreie Antworten und weitere Ziele erhältst du dauerhafte Abzeichen mit Datum. Dein Profil bleibt in diesem Browser.

### Raumoptionen

In der Lobby kannst du die Optionen frei kombinieren. Der **Tempo-Bonus** bringt bis zu 50 % mehr Punkte für schnelle Antworten. Mit dem **Joker** verdoppelst du einmal pro Runde deine Punkte für eine Frage inklusive Bonus. Bei **Teams** spielen Steinböcke gegen Murmeltiere. Der höhere gerundete Punktedurchschnitt gewinnt.

### Partyrunden und Finale

Nur bei «Alle gleichzeitig». Jede zweite Frage wird zu einer Partyrunde:

| Runde | Was du machst | Punkte |
| --- | --- | --- |
| **Schätzen** | Tipp eine Zahl, die nächste gewinnt. | 100, 70, 50 und 30 nach Abstand, sonst 10. Genau richtig gibt 50 dazu. |
| **Bluff** (ab 2 Personen) | Erfinde eine Antwort, die echt klingt. Danach suchen alle die richtige. | 100 für die richtige Antwort, 50 pro Person, die auf deinen Bluff hereinfällt |
| **Wer von uns?** (ab 3 Personen) | Wähl jemanden aus der Runde. | 50, wenn du wie die Mehrheit wählst (mindestens 2 Stimmen) |

Im **Finale** setzt du vor der letzten Frage geheim nichts, einen Viertel, die Hälfte oder alle deine Punkte.
Ab 50 Grundpunkten gewinnst du deinen Einsatz dazu, sonst ist er weg. Wer weniger als 50 Punkte hat, darf trotzdem bis zu 50 setzen.

Zum Schluss kommt die Siegerehrung: das Podest Platz für Platz und bis zu vier Auszeichnungen.
Die Texte liegen in `src/content/estimates.ts`, `bluffs.ts` und `who.ts`.

### Auf dem TV spielen

In der Lobby «TV-Ansicht öffnen» anklicken oder am TV auf der Startseite den Code eingeben und «Als TV-Bildschirm öffnen» wählen.
Der TV zeigt QR-Code, Frage, Uhr, Auflösung und Rangliste. Er spielt nicht mit, geantwortet wird am Handy.

## Gemeinsam im Raum

Reagiere in der Lobby, beim Zuschauen, nach deiner Antwort und am Ziel mit einem Emoji.
Als Host kannst du die Seite im selben Tab innerhalb von zwei Stunden seit der letzten Änderung neu laden.
Die Uhr läuft weiter. «Raum verlassen» löscht den gespeicherten Raum.
Wer kurz die Verbindung verliert, behält Punkte und Platz.
Geht der Host, übernimmt jemand anderes und die Runde läuft weiter: beim Verlassen sofort, bei einem Abbruch nach rund 8 Sekunden.
Für «Dein Weg» und «Fehler üben» zählen deine Grundpunkte ohne Tempo-Bonus, Joker und Wetten.
Wenn mindestens zwei Personen antworten, erhalten sie am Ziel das Abzeichen «Seilschaft».

## Effekte

Töne und Konfetti sind standardmässig eingeschaltet. Unter «Effekte» auf der Spielübersicht kannst du beides getrennt ausschalten. Der Lautsprecher in der Runde schaltet die Töne sofort um. Deine Auswahl bleibt lokal im Browser. Bei reduzierter Bewegung entfällt das Konfetti.
