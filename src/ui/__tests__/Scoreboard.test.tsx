import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { createRoom, roomReducer } from '../../domain/room'
import { Scoreboard } from '../Scoreboard'

describe('Scoreboard', () => {
  it('zeigt die Rangliste mit Punkten dieser Frage', () => {
    let s = createRoom('ABCD', { id: 'a', name: 'Anna', color: 'gold' }, { categoryIds: ['x'], count: 1, seconds: 30 })
    s = roomReducer(s, { type: 'join', player: { id: 'b', name: 'Ben', color: 'rose' } })
    s = roomReducer(s, { type: 'start', questions: [{ categoryId: 'x', kind: 'match', id: 'q' }], now: 0 })
    s = roomReducer(s, { type: 'answer', playerId: 'b', index: 0, points: 75 })
    s = roomReducer(s, { type: 'reveal' })
    render(<Scoreboard state={s} meId="a" />)
    const rows = within(screen.getByRole('list', { name: 'Rangliste' })).getAllByRole('listitem')
    expect(rows[0]).toHaveTextContent('Ben')
    expect(rows[0]).toHaveTextContent('+75')
    expect(rows[1]).toHaveTextContent('Anna (du)')
  })
})
