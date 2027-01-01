// Was in einer Runde passiert ist. Der Host zählt mit, am Schluss entstehen daraus die Auszeichnungen.

export interface PlayerStats {
  /** Wie oft als erste Person ganz richtig (nur Quizfragen) */
  fastest: number
  /** Wie oft eine Quizfrage ohne Punkte blieb */
  missed: number
  /** Wie oft beim Schätzen am nächsten dran */
  closest: number
  /** Wie viele Stimmen die eigenen Bluffs bekommen haben */
  fooled: number
  /** Wie oft auf den Bluff einer anderen Person hereingefallen */
  fellFor: number
  /** Wie viele Stimmen bei «Wer von uns?» */
  picked: number
}

export const emptyStats: PlayerStats = { fastest: 0, missed: 0, closest: 0, fooled: 0, fellFor: 0, picked: 0 }

export function validStats(s: PlayerStats) {
  return !!s && typeof s === 'object'
    && Object.keys(emptyStats).every(key => Number.isSafeInteger(s[key as keyof PlayerStats]) && s[key as keyof PlayerStats] >= 0)
}
