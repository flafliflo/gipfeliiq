export const STATIONS = [
  { name: 'Lago Maggiore', height: 193 },
  { name: 'Basel', height: 260 },
  { name: 'Bern', height: 540 },
  { name: 'Uetliberg', height: 870 },
  { name: 'Davos', height: 1560 },
  { name: 'Rigi Kulm', height: 1798 },
  { name: 'Pilatus', height: 2128 },
  { name: 'Säntis', height: 2502 },
  { name: 'Titlis', height: 3238 },
  { name: 'Eiger', height: 3967 },
  { name: 'Matterhorn', height: 4478 },
  { name: 'Dufourspitze', height: 4634 },
]

export const BADGES = {
  first: ['Erste Tour', 'Schliesse eine Runde ab.'],
  seilschaft: ['Seilschaft', 'Beende eine Runde im Raum mit mindestens einer weiteren Person.'],
  perfect: ['Makellos', 'Hole 1000 Punkte in einer Runde mit 10 Fragen.'],
  run: ['Lauf', 'Hole in einer Runde 5-mal in Folge 100 Punkte.'],
  steady: ['Dranbleiben', 'Schliesse die Tagestour 3 Tage in Folge ab.'],
  week: ['Wochenserie', 'Schliesse die Tagestour 7 Tage in Folge ab.'],
  month: ['Monatsserie', 'Schliesse die Tagestour 30 Tage in Folge ab.'],
  climber: ['Gipfelstürmer', 'Löse 10 Fragen in einem Gipfelsturm.'],
  expert: ['Bergprofi', 'Löse 25 Fragen in einem Gipfelsturm.'],
  fast: ['Blitzschnell', 'Hole 500 Punkte in einem Blitz.'],
  thunder: ['Donnerwetter', 'Hole 800 Punkte in einem Blitz.'],
  curious: ['Neugierig', 'Trainiere 10 verschiedene Kategorien.'],
  allrounder: ['Allrounder', 'Trainiere 30 verschiedene Kategorien.'],
  caughtUp: ['Aufgeholt', 'Löse 10 Fragen in «Fehler üben» fehlerfrei.'],
  summit: ['Auf dem Dach', "Erreiche die Dufourspitze auf 4'634 m."],
}

export type BadgeId = keyof typeof BADGES
export const BADGE_IDS = Object.keys(BADGES) as BadgeId[]

export interface Profile {
  points: number
  categories: string[]
  cleared: number
  badges: Partial<Record<BadgeId, string>>
}

export function emptyProfile(): Profile {
  return { points: 0, categories: [], cleared: 0, badges: {} }
}

export interface ProfileEvent {
  day: string
  points: number
  roomParticipants?: number
  finished?: boolean
  roundSize?: number
  roundPoints?: number
  perfectRun?: number
  dailyStreak?: number
  survivalSolved?: number
  blitzPoints?: number
  categoryId?: string
  cleared?: boolean
}

export interface Gains {
  metres: number
  stations: typeof STATIONS
  badges: BadgeId[]
}

export function metresClimbed(points: number) {
  return Math.floor(points / 10)
}

export function altitude(points: number) {
  return Math.min(STATIONS.at(-1)!.height, STATIONS[0].height + metresClimbed(points))
}

/** Eine geprüfte Antwort. Rundendaten enthalten diese Antwort bereits. */
export function advanceProfile(previous: Profile, event: ProfileEvent): Gains & { profile: Profile } {
  const points = previous.points + event.points
  const cleared = previous.cleared + (event.cleared ? 1 : 0)
  const categories = [...previous.categories]
  if (event.categoryId && !categories.includes(event.categoryId)) categories.push(event.categoryId)

  const earned: Record<BadgeId, boolean> = {
    first: !!event.finished,
    seilschaft: !!event.finished && (event.roomParticipants ?? 0) >= 2,
    perfect: !!event.finished && event.roundSize === 10 && event.roundPoints === 1000,
    run: (event.perfectRun ?? 0) >= 5,
    steady: (event.dailyStreak ?? 0) >= 3,
    week: (event.dailyStreak ?? 0) >= 7,
    month: (event.dailyStreak ?? 0) >= 30,
    climber: (event.survivalSolved ?? 0) >= 10,
    expert: (event.survivalSolved ?? 0) >= 25,
    fast: (event.blitzPoints ?? 0) >= 500,
    thunder: (event.blitzPoints ?? 0) >= 800,
    curious: categories.length >= 10,
    allrounder: categories.length >= 30,
    caughtUp: cleared >= 10,
    summit: altitude(points) === STATIONS.at(-1)!.height,
  }

  const badges = BADGE_IDS.filter((id) => earned[id] && !previous.badges[id])
  const dates = { ...previous.badges }
  for (const id of badges) dates[id] = event.day

  return {
    profile: { points, cleared, categories, badges: dates },
    badges,
    stations: STATIONS.filter(({ height }) => height > altitude(previous.points) && height <= altitude(points)),
    // Restpunkte früherer Runden zählen beim nächsten vollen Meter mit.
    metres: metresClimbed(points) - metresClimbed(previous.points),
  }
}
