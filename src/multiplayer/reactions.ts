import type { RoomState } from '../domain/room'

export const reactions = {
  '👏': 'Applaus', '😂': 'Lachen', '😮': 'Staunen', '🔥': 'Feuer', '😭': 'Weinen', '🧀': 'Käse',
}
export type Reaction = keyof typeof reactions

export function canReact(state: RoomState, playerId: string) {
  const player = state.players.find(p => p.id === playerId)
  return !!player && (state.phase !== 'question' || player.lastPoints !== null
    || (state.settings.mode === 'turns' && state.turnPlayerId !== playerId))
}

interface Bubble {
  id: number
  name: string
  reaction: Reaction
  timer: ReturnType<typeof setTimeout>
}

export class ReactionFeed {
  bubbles: Bubble[] = []
  private times = new Map<string, number[]>()
  private sequence = 0

  add(playerId: string, name: string, reaction: Reaction, now: number, notify: () => void) {
    if (typeof reaction !== 'string' || !Object.hasOwn(reactions, reaction)) return
    const recent = (this.times.get(playerId) ?? []).filter(t => now - t < 3000)
    if (recent.length >= 5) return
    this.times.set(playerId, [...recent, now])
    if (this.bubbles.length === 6) clearTimeout(this.bubbles.shift()!.timer)
    const id = ++this.sequence
    const timer = setTimeout(() => {
      this.bubbles = this.bubbles.filter(b => b.id !== id)
      notify()
    }, 2500)
    this.bubbles.push({ id, name, reaction, timer })
    notify()
  }

  clear() {
    for (const bubble of this.bubbles) clearTimeout(bubble.timer)
    this.bubbles = []
    this.times.clear()
  }
}
