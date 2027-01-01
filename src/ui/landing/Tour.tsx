import { CalendarDays, Coins, Gauge, Heart, Medal, PartyPopper, Repeat2, Smile, Sparkles, Trophy, Tv, Users, Zap, type LucideIcon } from 'lucide-react'
import { useReveal } from './hooks'

type Feature = [LucideIcon, string, string]

// Gleiche Symbole wie auf den Kacheln im Spiel (SoloTiles)
const tours: Feature[] = [
  [CalendarDays, 'Tagestour', 'Löse jeden Tag zehn neue Fragen.'],
  [Heart, 'Gipfelsturm', 'Wie weit kommst du mit drei Leben?'],
  [Zap, 'Blitz', 'Sammle in 90 Sekunden möglichst viele Punkte.'],
  [Repeat2, 'Fehler üben', 'Versuche deine verpassten Fragen noch einmal.'],
]

const options: Feature[] = [
  [PartyPopper, 'Partyrunden', 'Schätzen, Bluff und «Wer von uns?» lockern das Quiz auf.'],
  [Tv, 'TV-Ansicht', 'Frage auf dem grossen Bildschirm, Antworten am Handy.'],
  [Coins, 'Finale', 'Setz vor der letzten Frage geheim deine Punkte.'],
  [Medal, 'Siegerehrung', 'Mit Podest und Titeln wie «Meisterbluff».'],
  [Gauge, 'Tempo-Bonus', 'Antworte schnell für bis zu 50 % mehr.'],
  [Sparkles, 'Joker', 'Verdopple einmal pro Runde deine Punkte.'],
  [Users, 'Teams', 'Steinböcke gegen Murmeltiere.'],
  [Smile, 'Reaktionen', 'Schick ein Emoji in den Raum.'],
]

function Features({ items }: { items: Feature[] }) {
  return (
    <ul className="landing-features">
      {items.map(([Icon, name, hint]) => (
        <li key={name}>
          <Icon aria-hidden size={22} />
          <strong>{name}</strong>
          <span>{hint}</span>
        </li>
      ))}
    </ul>
  )
}

export function RoomFeatures() {
  return <Features items={options} />
}

// Serpentinen vom See bis zum Gipfel (Mitte jeder Kehre = eine Station)
const stops = [[46, 236], [122, 220], [198, 205], [164, 182], [244, 166], [203, 142], [272, 127], [234, 104], [273, 84], [262, 42]]
const path = 'M' + stops.map((stop) => stop.join(' ')).join(' L')

export function Tour() {
  const ref = useReveal<HTMLDivElement>()
  return (
    <section aria-labelledby="tour-title">
      <h2 className="landing-h2" id="tour-title">Allein auf Tour</h2>
      <div className="landing-tour">
        <Features items={tours} />
        <div className="ascent" ref={ref}>
          <strong>Jeder Punkt bringt dich höher.</strong>
          <svg viewBox="0 -4 400 258" role="img" aria-label="Dein Weg vom Lago Maggiore (193 m) bis zur Dufourspitze (4'634 m)">
            <defs>
              <linearGradient id="ascent-rock" x2="0" y2="1">
                <stop stopColor="#557da5" />
                <stop offset="1" stopColor="var(--night-2)" />
              </linearGradient>
            </defs>
            <circle cx="44" cy="40" r="17" fill="var(--snow)" />
            <path d="M0 196 58 128 108 166 168 98 214 142 300 96 340 134 400 104V254H0Z" fill="var(--raised)" />
            <path d="M40 254 112 200 150 176 184 128 206 112 262 38 300 92 322 118 352 178 400 226V254Z" fill="url(#ascent-rock)" />
            <path d="M262 38 300 92 322 118 352 178 400 226V254H312L290 196 304 152 276 98Z" fill="var(--night-2)" opacity="0.55" />
            <path d="M221 92 262 38 300 92 288 87 277 104 263 80 249 103 238 86Z" fill="var(--snow)" />
            <path d="M0 232Q52 222 104 236T190 254H0Z" fill="var(--glacier-deep)" opacity="0.55" />
            <path className="ascent-line" d={path} pathLength="1" />
            {stops.map(([x, y], index) => (
              <circle key={x} className="ascent-stop" cx={x} cy={y} r="5"
                style={{ animationDelay: `${250 + (index * 2000) / stops.length}ms` }} />
            ))}
            <path d="M262 40V12" stroke="var(--snow)" strokeWidth="2.5" />
            <path d="M262 12h24l-7 7 7 7h-24Z" fill="var(--gold)" />
            <path className="ascent-dot" d={path} pathLength="1" />
            <text x="252" y="25" textAnchor="end">Dufourspitze 4'634 m</text>
            <text x="10" y="200">Lago Maggiore</text>
            <text x="10" y="218">193 m</text>
          </svg>
          <strong><Trophy aria-hidden size={18} />15 Abzeichen unterwegs</strong>
        </div>
      </div>
    </section>
  )
}
