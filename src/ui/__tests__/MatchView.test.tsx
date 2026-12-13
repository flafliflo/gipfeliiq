import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { createRng } from '../../domain/random'
import { MatchView } from '../MatchView'
import { countryFixture, matchFixture, photoFixture } from './fixtures'

function setup() {
  const onDone = vi.fn()
  render(<MatchView categoryName="Testkategorie" question={matchFixture} rng={createRng(1)} onDone={onDone} />)
  return { onDone, user: userEvent.setup() }
}

describe('MatchView', () => {
  it('zeigt Frage, 5 Antworten und 4 Ziele', () => {
    setup()
    expect(screen.getByRole('heading', { name: 'Ordne die Hauptorte zu.' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /^Antwort / })).toHaveLength(5)
    expect(screen.getAllByRole('button', { name: /^Ziel / })).toHaveLength(4)
  })

  it('legt eine Antwort per Antippen auf ein Ziel', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: 'Antwort Chur' }))
    expect(screen.getByRole('button', { name: 'Antwort Chur' })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: 'Ziel Graubünden, leer' }))
    expect(screen.getByRole('button', { name: 'Ziel Graubünden: Chur' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Antwort Chur' })).not.toBeInTheDocument()
  })

  it('nimmt eine gelegte Antwort wieder weg', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: 'Antwort Chur' }))
    await user.click(screen.getByRole('button', { name: 'Ziel Graubünden, leer' }))
    await user.click(screen.getByRole('button', { name: 'Ziel Graubünden: Chur' }))
    expect(screen.getByRole('button', { name: 'Antwort Chur' })).toBeInTheDocument()
  })

  it('prüft erst, wenn alle Ziele belegt sind, und meldet die Punkte', async () => {
    const { user, onDone } = setup()
    const check = screen.getByRole('button', { name: 'Prüfen' })
    expect(check).toBeDisabled()
    for (const pair of matchFixture.pairs) {
      await user.click(screen.getByRole('button', { name: `Antwort ${pair.answer}` }))
      await user.click(screen.getByRole('button', { name: `Ziel ${pair.target}, leer` }))
    }
    await user.click(check)
    expect(screen.getByRole('status')).toHaveTextContent('4 von 4 richtig')
    await user.click(screen.getByRole('button', { name: 'Weiter' }))
    expect(onDone).toHaveBeenCalledWith(100)
  })

  it('zeigt bei Fehlern die richtige Lösung', async () => {
    const { user } = setup()
    const wrong: [string, string][] = [
      ['Lugano', 'Tessin'],
      ['Sitten', 'Wallis'],
      ['Chur', 'Graubünden'],
      ['Delsberg', 'Jura'],
    ]
    for (const [answer, target] of wrong) {
      await user.click(screen.getByRole('button', { name: `Antwort ${answer}` }))
      await user.click(screen.getByRole('button', { name: `Ziel ${target}, leer` }))
    }
    await user.click(screen.getByRole('button', { name: 'Prüfen' }))
    expect(screen.getByRole('status')).toHaveTextContent('3 von 4 richtig')
    expect(screen.getByText('richtig: Bellinzona')).toBeInTheDocument()
  })
})

describe('MatchView live (Multiplayer)', () => {
  it('meldet die Punkte schon beim Prüfen und zeigt statt Weiter einen Warte-Hinweis', async () => {
    const user = userEvent.setup()
    const onChecked = vi.fn()
    render(
      <MatchView categoryName="Kantone" question={matchFixture} rng={createRng(1)} onDone={vi.fn()} live onChecked={onChecked} />,
    )
    expect(screen.getByText('Kantone')).toBeInTheDocument()
    for (const pair of matchFixture.pairs) {
      await user.click(screen.getByRole('button', { name: `Antwort ${pair.answer}` }))
      await user.click(screen.getByRole('button', { name: `Ziel ${pair.target}, leer` }))
    }
    await user.click(screen.getByRole('button', { name: 'Prüfen' }))
    expect(onChecked).toHaveBeenCalledWith(100, expect.objectContaining({ kind: 'match' }))
    expect(screen.queryByRole('button', { name: 'Weiter' })).not.toBeInTheDocument()
    expect(screen.getByText('Warte auf die anderen …')).toBeInTheDocument()
  })

  it('meldet Zwischenstände und beim Prüfen die Zuordnung mit', async () => {
    const user = userEvent.setup()
    const onDraft = vi.fn()
    const onChecked = vi.fn()
    render(<MatchView categoryName="T" question={matchFixture} rng={createRng(1)} onDone={vi.fn()} live onDraft={onDraft} onChecked={onChecked} />)
    for (const { target, answer } of matchFixture.pairs) {
      await user.click(screen.getByRole('button', { name: `Antwort ${answer}` }))
      await user.click(screen.getByRole('button', { name: `Ziel ${target}, leer` }))
    }
    expect(onDraft).toHaveBeenLastCalledWith({ kind: 'match', assignment: expect.objectContaining({ Graubünden: 'Chur' }) })
    await user.click(screen.getByRole('button', { name: 'Prüfen' }))
    expect(onChecked).toHaveBeenCalledWith(100, { kind: 'match', assignment: expect.objectContaining({ Graubünden: 'Chur' }) })
  })

  it('zeigt bei Bildfragen Umrisse statt Namen und verrät die Namen erst nach dem Prüfen', async () => {
    const user = userEvent.setup()
    render(<MatchView categoryName="T" question={countryFixture} rng={createRng(1)} onDone={vi.fn()} />)
    expect(screen.getAllByRole('img', { name: /^Umriss \d$/ })).toHaveLength(4)
    expect(screen.queryByRole('button', { name: /Ziel Italien/ })).not.toBeInTheDocument()
    const answers = ['Italien', 'Chile', 'Japan', 'Island']
    for (let i = 0; i < 4; i++) {
      await user.click(screen.getByRole('button', { name: `Antwort ${answers[i]}` }))
      await user.click(screen.getAllByRole('button', { name: /^Ziel Umriss \d, leer$/ })[0])
    }
    await user.click(screen.getByRole('button', { name: 'Prüfen' }))
    for (const name of answers) expect(screen.getAllByText(new RegExp(name)).length).toBeGreaterThan(0)
  })

  it('zeigt Fotos mit Urheber und Lizenz, die Quelle erst nach dem Prüfen', async () => {
    const user = userEvent.setup()
    render(<MatchView categoryName="T" question={photoFixture} rng={createRng(1)} onDone={vi.fn()} />)
    expect(screen.getAllByRole('img', { name: /^Foto \d$/ })).toHaveLength(4)
    expect(screen.getByText(/Benh LIEU SONG/)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Quelle/ })).not.toBeInTheDocument()
    const answers = ['Eiffelturm', 'Atomium', 'Tower Bridge', 'Taj Mahal']
    for (const a of answers) {
      await user.click(screen.getByRole('button', { name: `Antwort ${a}` }))
      await user.click(screen.getAllByRole('button', { name: /^Ziel Foto \d, leer$/ })[0])
    }
    await user.click(screen.getByRole('button', { name: 'Prüfen' }))
    expect(screen.getAllByRole('link', { name: /Quelle/ })).toHaveLength(4)
  })
})
