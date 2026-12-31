export interface GameEvent {
  points?: number
  lifeLost?: boolean
  seconds?: number
  reaction?: boolean
  finished?: boolean
  badges?: number
  stations?: number
  record?: boolean
  perfect?: boolean
  won?: boolean
}

function soundFor(event: GameEvent) {
  if (event.badges || event.stations) return 'award'
  if (event.finished) return 'finish'
  if (event.lifeLost) return 'life'
  if (event.points !== undefined) return event.points === 100 ? 'perfect' : event.points >= 50 ? 'good' : 'soft'
  if (event.reaction) return 'reaction'
  if (event.seconds && event.seconds >= 1 && event.seconds <= 5) return 'tick'
}

export type Sound = NonNullable<ReturnType<typeof soundFor>>

export function effectsFor(event: GameEvent) {
  return {
    sound: soundFor(event),
    confetti: !!(event.finished && (event.perfect || event.record || event.badges || event.stations || event.won)),
  } as const
}
