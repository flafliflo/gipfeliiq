import { describe, expect, it } from 'vitest'
import { createRoom, createRoomCode, ranking, teamScores, roomReducer, type RoomState } from '../room'
import { createRng } from '../random'

const anna = { id: 'a', name: 'Anna', color: 'gold' }
const ben = { id: 'b', name: 'Ben', color: 'teal' }
const questions = [
  { categoryId: 'kantone', kind: 'match' as const, id: 'kantone-m1' },
  { categoryId: 'berge', kind: 'order' as const, id: 'berge-o1' },
]
const settings = { categoryIds: ['kantone', 'berge'], count: 2, seconds: 30 }

function lobby(): RoomState {
  let s = createRoom('ABCD', anna, settings)
  s = roomReducer(s, { type: 'join', player: ben })
  return s
}

function started(): RoomState {
  return roomReducer(lobby(), { type: 'start', questions, now: 1000 })
}

describe('createRoomCode', () => {
  it('erzeugt 4 gut lesbare Grossbuchstaben ohne I, O, 0, 1', () => {
    const rng = createRng(9)
    for (let i = 0; i < 50; i++) expect(createRoomCode(rng)).toMatch(/^[A-HJ-NP-Z]{4}$/)
  })
})

describe('roomReducer', () => {
  it('startet in der Lobby mit dem Host als Spieler', () => {
    const s = createRoom('ABCD', anna, settings)
    expect(s.phase).toBe('lobby')
    expect(s.hostId).toBe('a')
    expect(s.players.map((p) => p.name)).toEqual(['Anna'])
  })

  it('nimmt Spieler auf, aber nicht doppelt, und merkt sich Verbindungsabbrüche', () => {
    let s = roomReducer(lobby(), { type: 'join', player: { ...ben, name: 'Benji' } })
    expect(s.players).toHaveLength(2)
    expect(s.players[1].name).toBe('Benji')
    s = roomReducer(s, { type: 'leave', playerId: 'b' })
    expect(s.players[1].connected).toBe(false)
  })

  it('erhöht die Version bei jeder Änderung', () => {
    const s = lobby()
    expect(roomReducer(s, { type: 'join', player: { id: 'c', name: 'Clara', color: 'rose' } }).version).toBe(s.version + 1)
  })

  it('startet die erste Frage mit Frist', () => {
    const s = started()
    expect(s.phase).toBe('question')
    expect(s.index).toBe(0)
    expect(s.deadline).toBe(1000 + 30_000)
  })

  it('zählt Antworten einmal pro Frage und deckt auf, wenn alle geantwortet haben', () => {
    let s = started()
    s = roomReducer(s, { type: 'answer', playerId: 'a', index: 0, points: 75 })
    s = roomReducer(s, { type: 'answer', playerId: 'a', index: 0, points: 100 })
    expect(s.players[0].score).toBe(75)
    expect(s.phase).toBe('question')
    s = roomReducer(s, { type: 'answer', playerId: 'b', index: 0, points: 50 })
    expect(s.phase).toBe('reveal')
  })

  it('ignoriert Antworten für eine andere Frage und begrenzt Punkte auf 0–100', () => {
    let s = started()
    s = roomReducer(s, { type: 'answer', playerId: 'a', index: 1, points: 100 })
    expect(s.players[0].lastPoints).toBeNull()
    s = roomReducer(s, { type: 'answer', playerId: 'a', index: 0, points: 999 })
    expect(s.players[0].score).toBe(100)
  })

  it('wartet nicht auf Spieler ohne Verbindung', () => {
    let s = roomReducer(started(), { type: 'leave', playerId: 'b' })
    s = roomReducer(s, { type: 'answer', playerId: 'a', index: 0, points: 25 })
    expect(s.phase).toBe('reveal')
  })

  it('unterscheidet fehlende Antworten von echten null Punkten', () => {
    let s = roomReducer(started(), { type: 'answer', playerId: 'a', index: 0, points: 25 })
    s = roomReducer(s, { type: 'reveal' })
    expect(s.phase).toBe('reveal')
    expect(s.players[1].score).toBe(0)
    expect(s.players[1].lastPoints).toBeNull()
  })

  it('geht zur nächsten Frage und am Schluss ins Ziel', () => {
    let s = roomReducer(started(), { type: 'reveal' })
    s = roomReducer(s, { type: 'next', now: 5000 })
    expect(s.phase).toBe('question')
    expect(s.index).toBe(1)
    expect(s.deadline).toBe(35_000)
    expect(s.players.every((p) => p.lastPoints === null)).toBe(true)
    s = roomReducer(roomReducer(s, { type: 'reveal' }), { type: 'next', now: 9000 })
    expect(s.phase).toBe('finished')
  })

  it('setzt Punkte bei einem Neustart zurück', () => {
    let s = roomReducer(started(), { type: 'answer', playerId: 'a', index: 0, points: 80 })
    s = roomReducer(roomReducer(s, { type: 'reveal' }), { type: 'next', now: 0 })
    s = roomReducer(roomReducer(s, { type: 'reveal' }), { type: 'next', now: 0 })
    s = roomReducer(s, { type: 'start', questions, now: 0 })
    expect(s.players[0].score).toBe(0)
  })

  it('ändert Einstellungen nur in der Lobby', () => {
    const s = roomReducer(lobby(), { type: 'settings', settings: { ...settings, count: 10 } })
    expect(s.settings.count).toBe(10)
    expect(roomReducer(started(), { type: 'settings', settings }).version).toBe(started().version)
  })
})

describe('ranking', () => {
  it('sortiert nach Punkten, bei Gleichstand nach Name', () => {
    let s = started()
    s = roomReducer(s, { type: 'join', player: { id: 'c', name: 'Aaron', color: 'rose' } })
    s = roomReducer(s, { type: 'answer', playerId: 'b', index: 0, points: 50 })
    expect(ranking(s).map((p) => p.name)).toEqual(['Ben', 'Aaron', 'Anna'])
  })
})

describe('Antworten sichtbar machen', () => {
  it('speichert die Antwort jedes Spielers, damit alle sie in der Auflösung sehen', () => {
    const detail = { kind: 'place' as const, lat: 46.9, lon: 7.4 }
    let s = roomReducer(started(), { type: 'answer', playerId: 'a', index: 0, points: 80, detail })
    expect(s.players.find((p) => p.id === 'a')?.lastAnswer).toEqual(detail)
    s = roomReducer(s, { type: 'answer', playerId: 'b', index: 0, points: 20 })
    expect(s.phase).toBe('reveal')
    s = roomReducer(s, { type: 'next', now: 2000 })
    expect(s.players.every((p) => p.lastAnswer === null)).toBe(true)
  })
})

describe('Modus abwechselnd', () => {
  function turns(): RoomState {
    let s = createRoom('ABCD', anna, { ...settings, mode: 'turns' })
    s = roomReducer(s, { type: 'join', player: ben })
    return roomReducer(s, { type: 'start', questions, now: 1000 })
  }

  it('gibt jede Frage reihum einem Spieler', () => {
    let s = turns()
    expect(s.turnPlayerId).toBe('a')
    s = roomReducer(s, { type: 'answer', playerId: 'a', index: 0, points: 50 })
    s = roomReducer(s, { type: 'next', now: 2000 })
    expect(s.turnPlayerId).toBe('b')
  })

  it('wertet nur die Antwort des Spielers, der dran ist, und löst danach sofort auf', () => {
    let s = turns()
    s = roomReducer(s, { type: 'answer', playerId: 'b', index: 0, points: 100 })
    expect(s.players.find((p) => p.id === 'b')?.score).toBe(0)
    s = roomReducer(s, { type: 'answer', playerId: 'a', index: 0, points: 75 })
    expect(s.phase).toBe('reveal')
    expect(s.players.find((p) => p.id === 'a')?.score).toBe(75)
    // Zuschauer bekommen keine 0, sondern gar keine Wertung
    s = roomReducer(s, { type: 'reveal' })
    expect(s.players.find((p) => p.id === 'b')?.lastPoints).toBeNull()
  })

  it('überspringt Spieler, die nicht mehr verbunden sind', () => {
    let s = turns()
    s = roomReducer(s, { type: 'leave', playerId: 'b' })
    s = roomReducer(s, { type: 'answer', playerId: 'a', index: 0, points: 10 })
    s = roomReducer(s, { type: 'next', now: 2000 })
    expect(s.turnPlayerId).toBe('a')
  })

  it('löst auf, wenn der Spieler, der dran ist, den Raum verlässt', () => {
    let s = turns()
    s = roomReducer(s, { type: 'leave', playerId: 'a' })
    expect(s.phase).toBe('reveal')
  })
})

describe('Raumoptionen', () => {
  const options = { ...settings, speedBonus: true, jokers: true, teams: true }
  const start = { type: 'start', questions, now: 0 } as const
  const answer = { type: 'answer', index: 0, playerId: 'a', points: 100, now: 15000 } as const
  const ready = roomReducer(lobby(), { type: 'settings', settings: options })
  const game = roomReducer(ready, start)

  it.each([[0, 150], [15000, 125], [30000, 100], [35000, 100], [-1, 150]])('Tempo bei %i ms', (now, score) => {
    expect(roomReducer(game, { ...answer, now }).players[0].score).toBe(score)
  })

  it.each([0, 100])('Joker bei %i Punkten, Verbrauch und Neustart', (points) => {
    let s = roomReducer(game, { ...answer, points, joker: true })
    expect(s.players[0].score).toBe(points * 2.5)
    s = roomReducer(roomReducer(s, { type: 'reveal' }), { type: 'next', now: 0 })
    s = roomReducer(s, { ...answer, index: 1, joker: true })
    expect(s.players[0].lastPoints).toBe(125)
    s = roomReducer(roomReducer(s, { type: 'reveal' }), { type: 'next', now: 0 })
    expect(roomReducer(s, start).players[0].jokerUsed).toBe(false)
  })

  it('behält den Joker bei Zeitablauf, verdoppelt auch ohne Tempo', () => {
    const s = createRoom('ABCD', anna, { ...settings, jokers: true })
    const next = roomReducer(roomReducer(roomReducer(s, start), { type: 'reveal' }), { type: 'next', now: 0 })
    expect(roomReducer(next, { ...answer, index: 1, joker: true }).players[0].score).toBe(200)
  })

  it('verteilt Nachzügler und zählt getrennte Spieler nur mit Punkten', () => {
    let s = roomReducer(game, { ...answer, points: 81, now: 30000 })
    s = roomReducer(s, { type: 'join', player: { ...ben, id: 'c' } })
    expect(s.players.map((p) => p.team)).toEqual(['Steinböcke', 'Murmeltiere', 'Steinböcke'])
    s = roomReducer(s, { type: 'leave', playerId: 'a' })
    expect(teamScores(s)).toEqual([41, 0])
    expect(teamScores(roomReducer(s, { type: 'leave', playerId: 'c' }))).toEqual([81, 0])
    expect(roomReducer(s, { type: 'team', playerId: 'b', team: 'Steinböcke' })).toBe(s)
  })

  it('blockiert leere Teams und mischt gleichmässig', () => {
    const s = roomReducer(ready, { type: 'team', playerId: 'b', team: 'Steinböcke' })
    expect(roomReducer(s, start)).toBe(s)
    const mixed = roomReducer(s, { type: 'shuffle', ids: ['b', 'a'] })
    expect(mixed.players.map((p) => p.team)).toEqual(['Murmeltiere', 'Steinböcke'])
    expect(roomReducer(mixed, start).phase).toBe('question')
  })

  it('verwirft ungültige Eingaben', () => {
    for (const points of [NaN, Infinity, '80', null]) {
      expect(roomReducer(game, { ...answer, points: points as number })).toBe(game)
    }
    expect(roomReducer(game, { ...answer, playerId: 'x' })).toBe(game)
    expect(roomReducer(game, { ...answer, joker: 1 as never }).players[0].score).toBe(125)
    expect(roomReducer(ready, { type: 'team', playerId: 'a', team: 'x' as never })).toBe(ready)
  })
})

it('friert die Teamwertung auch für Mitglieder ohne Punkte ein', () => {
  let s = roomReducer(lobby(), { type: 'settings', settings: { ...settings, teams: true } })
  const join = (id: string) => roomReducer(s, { type: 'join', player: { ...ben, id } })
  s = join('c')
  s = join('d')
  s = roomReducer(s, { type: 'start', questions: questions.slice(0, 1), now: 1 })
  s = roomReducer(s, { type: 'answer', playerId: 'a', index: 0, points: 100 })
  s = roomReducer(s, { type: 'answer', playerId: 'b', index: 0, points: 60 })
  s = roomReducer(s, { type: 'leave', playerId: 'd' })
  s = roomReducer(roomReducer(s, { type: 'reveal' }), { type: 'next', now: 2 })
  expect(teamScores(s)).toEqual([50, 60])
  s = roomReducer(s, { type: 'leave', playerId: 'c' })
  expect(teamScores(s)).toEqual([50, 60])
  s = join('d')
  s = join('e')
  expect(s.players[4].team).toBeDefined()
  expect(s.players.slice(3).map(p => p.roundTeam)).toEqual([undefined, undefined])
  expect(teamScores(s)).toEqual([50, 60])
})

it('geht nach Austritt, Beitritt und Rückkehr vom letzten Zug aus weiter', () => {
  let s = roomReducer(lobby(), { type: 'settings', settings: { ...settings, mode: 'turns' } })
  s = roomReducer(s, { type: 'start', questions: Array(6).fill(questions[0]), now: 1 })
  function next(id: string) {
    s = roomReducer(roomReducer(s, { type: 'reveal' }), { type: 'next', now: 2 })
    expect(s.turnPlayerId).toBe(id)
  }
  next('b')
  s = roomReducer(s, { type: 'join', player: { ...ben, id: 'c' } })
  next('c')
  s = roomReducer(s, { type: 'leave', playerId: 'b' })
  next('a')
  s = roomReducer(s, { type: 'join', player: ben })
  next('b')
  next('c')
})
