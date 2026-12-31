import type { Sound } from './events'

export interface EffectPlayer {
  unlock(): void
  play(sound: Sound): void
  stop(): void
}

export const silentPlayer: EffectPlayer = {
  unlock() {},
  play() {},
  stop() {},
}

const tones: Record<Sound, number[]> = {
  perfect: [660, 990],
  good: [587, 740],
  soft: [392],
  life: [440, 330],
  reaction: [880],
  tick: [620],
  award: [740, 988, 1480],
  finish: [523, 784, 880, 1047],
}

export function createAudioPlayer(open = () => new AudioContext()): EffectPlayer {
  let context: AudioContext | undefined
  let master: GainNode | undefined
  let busyUntil = 0

  function stop() {
    try {
      if (master && context) master.gain.setTargetAtTime(0, context.currentTime, 0.003)
    } catch {
      // Der Browser kann Audio jederzeit sperren.
    }
    master = undefined
    busyUntil = 0
  }

  return {
    stop,
    unlock() {
      try {
        context ??= open()
        if (context.state === 'suspended') void context.resume().catch(() => {})
      } catch {
        // Ohne Audio bleibt das Spiel stumm.
      }
    },
    play(sound) {
      try {
        if (context?.state !== 'running') return
        const now = context.currentTime
        if (now < busyUntil && (sound === 'tick' || sound === 'reaction')) return
        stop()
        master = context.createGain()
        master.gain.value = sound === 'tick' ? 0.025 : 0.085
        master.connect(context.destination)
        const duration = sound === 'finish' ? 0.21 : sound === 'tick' ? 0.055 : 0.12
        let start = now
        for (const frequency of tones[sound]) {
          const oscillator = context.createOscillator()
          const envelope = context.createGain()
          oscillator.frequency.value = frequency
          envelope.gain.setValueAtTime(0, start)
          envelope.gain.linearRampToValueAtTime(1, start + 0.009)
          envelope.gain.exponentialRampToValueAtTime(0.001, start + duration - 0.005)
          envelope.gain.linearRampToValueAtTime(0, start + duration)
          oscillator.connect(envelope)
          envelope.connect(master)
          oscillator.start(start)
          start += duration
          oscillator.stop(start)
        }
        busyUntil = start
      } catch {
        stop()
      }
    },
  }
}
