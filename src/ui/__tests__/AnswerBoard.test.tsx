import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AnswerBoard } from '../AnswerBoard'
import { mapsFixture, matchFixture, orderFixture, placeFixture } from './fixtures'

const anna = { id: 'a', name: 'Anna', color: 'gold' }
const ben = { id: 'b', name: 'Ben', color: 'glacier' }
const category = { id: 'kantone', name: 'Kantone', group: 'Schweiz' as const, scope: 'schweiz' as const, icon: 'Landmark', match: [], order: [], place: [] }

describe('AnswerBoard', () => {
  it('zeigt bei Zuordnungen pro Spieler, was er wohin gelegt hat und ob es stimmt', () => {
    const right = Object.fromEntries(matchFixture.pairs.map((p) => [p.target, p.answer]))
    const wrong = { ...right, [matchFixture.pairs[0].target]: matchFixture.decoy }
    render(
      <AnswerBoard
        resolved={{ kind: 'match', question: matchFixture, category }}
        maps={mapsFixture}
        entries={[
          { player: anna, detail: { kind: 'match', assignment: right } },
          { player: ben, detail: { kind: 'match', assignment: wrong } },
        ]}
        showSolution
      />,
    )
    const table = screen.getByRole('table', { name: 'Antworten der Spieler' })
    expect(within(table).getByRole('columnheader', { name: 'Anna' })).toBeInTheDocument()
    const first = matchFixture.pairs[0]
    expect(within(table).getByRole('cell', { name: `Anna: ${first.answer}, richtig` })).toBeInTheDocument()
    expect(within(table).getByRole('cell', { name: `Ben: ${matchFixture.decoy}, falsch` })).toBeInTheDocument()
  })

  it('zeigt bei Ortsfragen alle Tipps und die Distanzen', () => {
    render(
      <AnswerBoard
        resolved={{ kind: 'place', question: placeFixture, category }}
        maps={mapsFixture}
        entries={[
          { player: anna, detail: { kind: 'place', lat: placeFixture.lat, lon: placeFixture.lon } },
          { player: ben, detail: { kind: 'place', lat: 47.37, lon: 8.54 } },
        ]}
        showSolution
      />,
    )
    expect(screen.getByRole('img', { name: /Tipps aller Spieler/ })).toBeInTheDocument()
    expect(screen.getByText('Anna')).toBeInTheDocument()
    expect(screen.getByText('Anna').parentElement?.textContent).toBe('Anna 0 km')
    expect(screen.getByText('0 km')).toBeInTheDocument()
    expect(screen.getByText(/^9\d km$/)).toBeInTheDocument()
  })

  it('zeigt beim Zuschauen den Zwischenstand ohne Lösung', () => {
    render(
      <AnswerBoard
        resolved={{ kind: 'order', question: orderFixture, category }}
        maps={mapsFixture}
        entries={[{ player: anna, detail: { kind: 'order', order: orderFixture.items.map((i) => i.label).reverse() } }]}
      />,
    )
    const table = screen.getByRole('table', { name: 'Antworten der Spieler' })
    expect(within(table).getByRole('cell', { name: 'Anna: Matterhorn' })).toBeInTheDocument()
    expect(screen.queryByText(/richtig/)).not.toBeInTheDocument()
  })
})

it('zeigt die Lösung in der Zelle und markiert nur den verschobenen Eintrag', () => {
  const labels = orderFixture.items.map(item => item.label)
  render(<AnswerBoard resolved={{ kind: 'order', question: orderFixture, category }} maps={mapsFixture}
    entries={[{ player: anna, detail: { kind: 'order', order: [...labels.slice(1), labels[0]] } }]} showSolution />)
  expect(screen.getAllByRole('cell', { name: /Anna: .*, richtig/ })).toHaveLength(4)
  expect(screen.getByRole('cell', { name: /Anna: .*, falsch/ })).toHaveTextContent(labels[0])
  expect(screen.getAllByText('Anna')).toHaveLength(1)
})

it('stapelt die Antworten am Handy ab zwei Spielern', () => {
  const props = { resolved: { kind: 'order' as const, question: orderFixture, category }, maps: mapsFixture }
  const { rerender } = render(<AnswerBoard {...props} entries={[{ player: anna, detail: null }]} />)
  const board = screen.getByRole('table').parentElement
  expect(board).not.toHaveClass('is-stacked')
  rerender(<AnswerBoard {...props} entries={[{ player: anna, detail: null }]} showSolution />)
  expect(board).toHaveClass('is-compact')
  rerender(<AnswerBoard {...props} entries={[{ player: anna, detail: null }, { player: ben, detail: null }]} />)
  expect(board).toHaveClass('is-stacked')
})

it('zeigt beim Zuschauen ohne Tipp die ganze Karte statt der Gegend der Lösung', () => {
  render(<AnswerBoard resolved={{ kind: 'place', question: placeFixture, category }} maps={mapsFixture} entries={[{ player: anna, detail: null }]} />)
  expect(screen.getByRole('img', { name: /Tipps aller Spieler/ }).getAttribute('viewBox')).toMatch(/^0\.0 0\.0 1000\.0 /)
})
