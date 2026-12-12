# gipfeliIQ – Design

Schweizer Wissensspiel im Browser, inspiriert vom Zuordnungs-Prinzip von matchiq.de
(Analyse: `docs/research/2026-12-12-analyse-matchiq.md`). Entscheide mit Flavio (12.12.2026):
Name gipfeliIQ, nur Deutsch (CH, „ss“ statt „ß“), drei Modi, öffentliches Repo mit GitHub Pages.

## Ziel

In 2 Minuten eine Runde spielen, ohne Konto, auf Handy und PC. Jeder Modus prüft eine andere
Art von Wissen und braucht eine andere Interaktion, statt überall nur „rumschieben“.

## Modi

| Modus | Wissen | Interaktion | Punkte |
| --- | --- | --- | --- |
| **Zuordnen** | Fakten-Paare (Kanton ↔ Hauptort, Dialektwort ↔ Bedeutung) | Antwort antippen, dann Ziel antippen; alternativ ziehen; Tastatur (Tab + Enter) | 4 Ziele, 5 Antworten (1 Köder). 25 Punkte pro richtiges Paar |
| **Karte** („Wo liegt's?“) | Räumlich: Orte, Berge, Seen | Punkt auf Schweizer Karte antippen; Tastatur: Pfeiltasten bewegen Fadenkreuz, Enter setzt | 100 bei 0 km, linear bis 0 bei 150 km. Danach Lösung + Distanz anzeigen |
| **Reihenfolge** | Zeit/Grösse: Kantonsbeitritte, Berge nach Höhe, Seen nach Fläche | Einträge mit Hoch/Runter-Knöpfen (und Tastatur) umsortieren, dann „Prüfen“ | 5 Einträge, 20 Punkte pro Eintrag an richtiger Stelle |

Eine Runde = 5 Fragen eines Modus, zufällig aus dem Pool, max. 500 Punkte. Am Ende:
Ergebnis, Bestwert pro Modus (localStorage), „Nochmal“.

## Architektur (Vite + React + TypeScript)

Begründung Stack: Vite ist schnell und einfach, kein Server nötig; Vitest teilt die Vite-Config;
reine Logik in `domain/` ist ohne React testbar.

```
src/
  domain/      Reines TS, kein React: matching.ts, ordering.ts, geo.ts, round.ts, random.ts
  content/     Fragen-Daten + types.ts (Schema), switzerland.ts (Umriss lat/lon)
  storage/     best-scores.ts (Port + localStorage-Adapter)
  ui/          Komponenten: Home, MatchGame, MapGame, OrderGame, Result, kit (Button, Card …)
  App.tsx      Einfache Zustands-Navigation (home → game → result), kein Router nötig
```

- **Zufall injizieren:** Funktionen bekommen `rng: () => number`, Tests nutzen einen festen Seed.
- **Karte:** Umriss als lat/lon-Polygon; Projektion equirektangulär mit cos(46.8°)-Korrektur,
  Distanz per Haversine. Vereinfachter Umriss (stilisiert), kein Kartendienst nötig.
- **Bestwerte:** Interface `BestScoreStore` mit localStorage- und In-Memory-Adapter (Tests).

## Fehlerfälle

- localStorage nicht verfügbar → In-Memory-Fallback, Spiel läuft trotzdem.
- Pool kleiner als 5 Fragen → Runde nimmt so viele wie vorhanden.

## Tests

- Vitest + Testing Library (jsdom). TDD: zuerst Domänen-Tests, dann Komponenten-Tests über Rolle/Label.
- Inhalts-Test: jede Frage gültig (Zuordnen: 4 Paare + 1 Köder, eindeutig; Karte: Koordinaten in der Schweiz;
  Reihenfolge: 5 Einträge, eindeutige Werte).
- CI: GitHub Actions führt lint, typecheck, test, build aus und deployt `dist/` auf GitHub Pages.

## Nicht im Umfang (YAGNI)

Login, Multiplayer übers Netz, Turnier, Preis-Schätzen, FR/IT. Struktur lässt das später zu.
