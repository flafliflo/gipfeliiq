# gipfeliIQ

Das Schweizer Wissensspiel im Browser. Fünf Fragen pro Runde, kein Konto, sofort spielbar.

**Spielen:** https://flafliflo.github.io/gipfeliiq/

## Spielmodi

| Modus | Was du machst | Punkte |
| --- | --- | --- |
| **Zuordnen** | Paare bilden: Kanton ↔ Hauptort, Dialektwort ↔ Bedeutung, Spezialität ↔ Region. Eine Antwort ist ein Köder. Antippen, ziehen oder mit der Tastatur. | 25 pro richtiges Paar |
| **Karte** | „Wo liegt «Bellinzona»?“ – Ort auf der Schweizer Karte antippen (oder Pfeiltasten + Enter). | 100 bei Volltreffer, 0 ab 150 km |
| **Reihenfolge** | Kantonsbeitritte, Berge, Seen, Pässe, Ereignisse sortieren – mit Hoch/Runter-Knöpfen. | 20 pro Eintrag am richtigen Platz |

Bestwerte pro Modus bleiben im Browser gespeichert (localStorage).

Die Idee stammt vom Zuordnungs-Quiz [matchiq.de](https://matchiq.de/). gipfeliIQ ist ein eigenes Produkt
mit Schweizer Inhalten und zwei neuen Interaktionen (Karte, Zeitstrahl). Analyse: [docs/research](docs/research/).

## Entwickeln

```bash
npm install
npm run dev          # Dev-Server: http://localhost:5173/gipfeliiq/
npm test             # Vitest (Logik + Komponenten)
npm run test:watch   # Tests im Watch-Modus (TDD)
npm run lint         # oxlint
npm run typecheck    # TypeScript
npm run build        # Statischer Build nach dist/
```

## Aufbau

```
src/
  domain/    Reine Logik ohne React: Zuordnen, Reihenfolge, Geo (Distanz, Projektion), Zufall
  content/   Fragen (Zuordnen, Orte, Reihenfolge) und vereinfachter Schweizer Umriss
  storage/   Bestwerte: Interface + localStorage- und In-Memory-Adapter
  ui/        Komponenten (Startseite mit Wegweiser, Spielrahmen, drei Modi, Ergebnis)
  main.tsx   Composition Root: wählt echte Daten, Zufall und Speicher
docs/        Analyse, Design-Spezifikation
```

**Warum so?**

- **Vite + React + TypeScript:** schneller Start, kein Server nötig, läuft als statische Seite auf GitHub Pages.
- **Logik getrennt von UI:** `domain/` ist reines TypeScript und darum einfach zu testen (TDD).
- **Zufall wird injiziert** (`rng`): Tests laufen mit festem Seed und sind immer gleich.
- **Kein Kartendienst:** Die Karte ist ein SVG aus einem vereinfachten Umriss; Distanzen per Haversine-Formel.

## Gestaltung

Vorbild sind die gelben Schweizer Wanderwegweiser: Die Startseite ist ein Wegweiser, jedes Schild ein Modus,
mit „Wanderzeit“ statt Fragenanzahl. Rundherum bleibt es ruhig wie auf einer Landeskarte
(Papiergrün, Schiefer, Seeblau). Schrift: Figtree. Kein Schweizerkreuz im Logo
(Wappenschutzgesetz).

## Neue Fragen hinzufügen

Fragen liegen in `src/content/*.ts` und folgen den Typen in `src/content/types.ts`.
Der Test `src/content/__tests__/content.test.ts` prüft jede Frage (z. B. 4 Paare + 1 Köder,
Koordinaten in der Schweiz, keine „ß“).
