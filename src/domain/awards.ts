import type { RoomPlayer } from './room'

const titles = {
  fastest: 'Schnellster Finger',
  closest: 'Adlerauge',
  fooled: 'Meisterbluff',
  stakeWon: 'Alles auf eine Karte',
  picked: 'Gesprächsthema',
  stakeLost: 'Mut zur Lücke',
  fellFor: 'Zu gut für diese Welt',
  missed: 'Pechvogel',
}

type Id = keyof typeof titles
export type Award = { id: Id, title: string, text: string, player: RoomPlayer }

function value(p: RoomPlayer, id: Id) {
  if (id === 'stakeWon' || id === 'stakeLost') return p.stakeWon === (id === 'stakeWon') ? p.stake ?? 0 : 0
  return p.stats?.[id] ?? 0
}

function description(id: Id, n: number) {
  const points = n === 1 ? '1 Punkt' : n + ' Punkte'
  return {
    fastest: `War ${n}-mal zuerst richtig`,
    closest: `Lag beim Schätzen ${n}-mal am nächsten`,
    fooled: `Hat andere ${n}-mal hereingelegt`,
    stakeWon: `Hat im Finale ${points} gewonnen`,
    stakeLost: `Hat im Finale ${points} verspielt`,
    picked: `Bekam bei «Wer von uns?» ${n} ${n === 1 ? 'Stimme' : 'Stimmen'}`,
    fellFor: `Ist auf ${n} ${n === 1 ? 'Bluff' : 'Bluffs'} hereingefallen`,
    missed: `Ging ${n}-mal leer aus`,
  }[id]
}

export function awards(players: readonly RoomPlayer[], max = 4): Award[] {
  const group = players.filter(p => p.answered || p.connected).sort((a, b) =>
    b.score - a.score || a.name.localeCompare(b.name, 'de-CH') || a.id.localeCompare(b.id, 'de-CH'))
  if (group.length < 2 || max < 1) return []
  const order = [...group.slice(3), ...group.slice(0, 3)]
  const categories = (Object.keys(titles) as Id[]).flatMap(id => {
    const n = Math.max(...group.map(p => value(p, id)))
    if (n < (id === 'missed' ? 2 : 1)) return []
    const leaders = order.filter(p => value(p, id) === n)
    const positive = !['stakeLost', 'fellFor', 'missed'].includes(id)
    return [{ id, title: titles[id], text: description(id, n), leaders, positive }]
  })
  const count = Math.min(Math.floor(max), categories.length)
  const minimum = Math.min(Math.ceil(count / 2), categories.filter(c => c.positive).length)
  const podium = group.slice(0, 3)
  let best: Award[] = []
  let bestScore = -1

  // Bei acht Kategorien gibt es höchstens 256 Teilmengen. Für jede verteilen
  // wir geteilte Bestwerte durch Umhängen bereits vergebener Auszeichnungen.
  for (let mask = 1; mask < 2 ** categories.length; mask++) {
    const chosen = categories.filter((_, i) => mask & (1 << i))
    if (chosen.length !== count || chosen.filter(c => c.positive).length < minimum) continue
    const assigned = new Map<RoomPlayer, typeof chosen[number]>()
    function assign(category: typeof chosen[number], seen: Set<RoomPlayer>): boolean {
      for (const p of category.leaders) {
        if (seen.has(p)) continue
        seen.add(p)
        const previous = assigned.get(p)
        if (!previous || assign(previous, seen)) {
          assigned.set(p, category)
          return true
        }
      }
      return false
    }
    for (const category of chosen) assign(category, new Set())
    const result = chosen.map(({ id, title, text, leaders }) => ({
      id, title, text, player: leaders.find(p => assigned.get(p)?.id === id) ?? leaders[0],
    }))
    const score = assigned.size * (count + 1) + result.filter(a => !podium.includes(a.player)).length
    if (score > bestScore) {
      bestScore = score
      best = result
    }
  }
  return best
}
