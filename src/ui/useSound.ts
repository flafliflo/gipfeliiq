import { createContext, useContext } from 'react'
import { silentPlayer } from '../effects/audio'
import { effectsFor, type GameEvent } from '../effects/events'
import type { Settings } from '../effects/settings'

export const EffectContext = createContext({
  settings: { sound: true, confetti: true },
  toggle: (_key: keyof Settings) => {},
  play: silentPlayer.play,
})

export function useSound() {
  const { play } = useContext(EffectContext)
  return (event: GameEvent) => {
    const { sound } = effectsFor(event)
    if (sound) play(sound)
  }
}
