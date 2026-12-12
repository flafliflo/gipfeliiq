# ADR 0001: Multiplayer mit Supabase Realtime

- Status: angenommen
- Datum: 2026-12-12
- Entscheid: Flavio

## Kontext

gipfeliIQ v2 soll Multiplayer-Räume haben: Raum erstellen, Code teilen, alle sehen dieselbe Frage,
Live-Rangliste. Das Frontend bleibt eine statische Seite auf GitHub Pages; es braucht also einen
gehosteten Echtzeit-Dienst. Kosten: nur Gratis-Stufen.

## Optionen

| Option | Vorteile | Nachteile |
| --- | --- | --- |
| **Supabase Realtime** | Kanäle mit Broadcast + Presence, Postgres und Auth später im selben Projekt, gute Doku, SQL als Lerneffekt | Gratis-Projekt pausiert nach 7 Tagen ohne Nutzung, max. 200 gleichzeitige Verbindungen |
| Firebase | Sehr verbreitet, Realtime Database, anonyme Anmeldung | NoSQL, Google-Konto, 100 gleichzeitige Verbindungen gratis |
| Cloudflare / PartyKit | Eigener Spielserver, sauber gegen Schummeln | Mehr eigener Server-Code, keine fertige Datenbank/Anmeldung |

## Entscheid

**Supabase Realtime** mit **Host-Steuerung**:

- Jeder Raum ist ein Realtime-Kanal `room:<CODE>`.
- Der Browser, der den Raum erstellt (Host), führt den Spielzustand (reine Funktion `roomReducer`)
  und sendet ihn nach jeder Änderung an alle. Mitspieler schicken nur ihre Antworten (Punkte).
- **Anmelden mit Namen:** Name + zufällige Spieler-ID werden im Browser gespeichert. Für Räume reicht das.
  Echte Konten (E-Mail) und eine Bestenliste in Postgres können später mit Supabase Auth dazukommen.
- Die App kennt nur das Interface `RoomTransport`. Adapter: Supabase (online) und BroadcastChannel
  (mehrere Tabs im selben Browser, für Entwicklung und Tests ohne Konto).

## Folgen

- Flavio erstellt ein Supabase-Projekt und hinterlegt URL und *publishable/anon key* als
  GitHub-Variablen (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). Der anon key ist öffentlich
  gedacht; ohne Datenbank-Tabellen gibt es nichts zu schützen.
- Ohne diese Variablen läuft Multiplayer nur zwischen Tabs im selben Browser (Hinweis in der App).
- Schummeln ist möglich (Punkte werden vom Mitspieler gemeldet). Für Spiele unter Freunden okay;
  ein Server-Schiedsrichter wäre ein späterer Schritt (z. B. Supabase Edge Function).
