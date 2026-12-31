import { Volume2, VolumeX } from 'lucide-react'
import { useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { createAudioPlayer, type EffectPlayer } from '../effects/audio'
import { effectsFor, type GameEvent } from '../effects/events'
import { createEffectStore, type Settings } from '../effects/settings'
import { prefersReducedMotion } from './landing/hooks'
import { EffectContext } from './useSound'
import './effects.css'

const audio = createAudioPlayer()

export function Effects({ children, storage, player = audio }: {
  children: ReactNode
  storage?: Storage
  player?: EffectPlayer
}) {
  const [store] = useState(() => createEffectStore(storage))
  const [settings, setSettings] = useState(store.read)
  useEffect(() => {
    const gestures = ['pointerdown', 'keydown', 'click']
    const unlock = () => {
      if (store.read().sound) player.unlock()
    }
    for (const gesture of gestures) window.addEventListener(gesture, unlock, true)
    return () => {
      for (const gesture of gestures) window.removeEventListener(gesture, unlock, true)
      player.stop()
    }
  }, [player, store])

  function toggle(key: keyof Settings) {
    const next = { ...settings, [key]: !settings[key] }
    store.write(next)
    if (key === 'sound') {
      if (next.sound) player.unlock()
      else player.stop()
    }
    setSettings(next)
  }

  return (
    <EffectContext value={{ settings, toggle, play: (sound) => {
      if (store.read().sound) player.play(sound)
    } }}>
      {children}
    </EffectContext>
  )
}

export function SoundButton() {
  const { settings, toggle } = useContext(EffectContext)
  const Icon = settings.sound ? Volume2 : VolumeX
  return (
    <button type="button" className="icon-btn sound-button" onClick={() => toggle('sound')}
      aria-label={settings.sound ? 'Töne ausschalten' : 'Töne einschalten'}>
      <Icon aria-hidden size={21} />
    </button>
  )
}

export function EffectSettings() {
  const { settings, toggle } = useContext(EffectContext)
  return (
    <section className="effect-settings" aria-labelledby="effects-title">
      <h2 id="effects-title" className="section-title">Effekte</h2>
      {(['sound', 'confetti'] as const).map((key) => (
        <label className="room-option" key={key}>
          <input type="checkbox" role="switch" checked={settings[key]} onChange={() => toggle(key)} />
          {key === 'sound' ? 'Töne' : 'Konfetti'}
        </label>
      ))}
    </section>
  )
}

function alreadyShown(key: string) {
  try {
    return !!key && !!sessionStorage.getItem(key)
  } catch {
    return false
  }
}

export function FinishEffects({ round, ...event }: GameEvent & { round?: string }) {
  const { settings, play } = useContext(EffectContext)
  const started = useRef(false)
  const key = round ? 'gipfeliiq.finish.' + round : ''
  const [result] = useState(() => alreadyShown(key) ? null : effectsFor({ ...event, finished: true }))
  const [visible, setVisible] = useState(() => !!result?.confetti && settings.confetti && !prefersReducedMotion())
  useEffect(() => {
    if (started.current || !result) return
    started.current = true
    try {
      if (key) sessionStorage.setItem(key, '1')
    } catch {
      // Ohne Tab-Speicher schützt noch die Referenz der Ergebnisseite.
    }
    if (result.sound) play(result.sound)
  }, [key, result, play])

  useEffect(() => {
    if (!visible) return
    const timer = setTimeout(() => setVisible(false), 2500)
    return () => clearTimeout(timer)
  }, [visible])
  return visible && settings.confetti ? <Confetti /> : null
}

const colors = ['gold', 'glacier', 'lime', 'rose', 'orange', 'violet']

function Confetti() {
  return (
    <div className="confetti" aria-hidden>
      {Array.from({ length: 66 }, (_, i) => (
        <i key={i} style={{
          left: (i * 37 % 100) + '%',
          background: 'var(--player-' + colors[i % colors.length] + ')',
          animationDelay: (i * 131 % 480) + 'ms',
          animationDuration: (1500 + i * 67 % 500) + 'ms',
        }} />
      ))}
    </div>
  )
}
