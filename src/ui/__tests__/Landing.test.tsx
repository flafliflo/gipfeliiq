import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import landingCss from '../landing.css?raw'
import { Landing } from '../Landing'
import { questionCount } from '../../content/types'
import { categoriesFixture } from './fixtures'
import { BADGE_IDS } from '../../domain/profile'

const catalog = categoriesFixture.map(category => ({ ...category, questions: questionCount(category) }))

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('Landing', () => {
  it('zeigt Tour, Abzeichen und Raumoptionen auch ohne Bewegung', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    render(<Landing categories={catalog} onStart={vi.fn()} />)
    const tour = screen.getByRole('region', { name: 'Allein auf Tour' })
    expect(tour).not.toHaveClass('scroll-reveal')
    expect(tour).toHaveTextContent(`${BADGE_IDS.length} Abzeichen unterwegs`)
    for (const name of ['Tagestour', 'Gipfelsturm', 'Blitz', 'Fehler üben']) expect(tour).toHaveTextContent(name)
    const friends = screen.getByRole('region', { name: 'Mit Freunden in drei Schritten' })
    for (const name of ['Partyrunden', 'Finale', 'Siegerehrung', 'TV-Ansicht', 'Tempo-Bonus', 'Joker', 'Teams', 'Reaktionen']) expect(friends).toHaveTextContent(name)
  })

  it('verwendet die Klasse der Antwortansicht im Raum nicht', () => {
    expect(landingCss).not.toMatch(/\.reveal(?![\w-])/)
  })

  it('zeigt Titel, Zahlen und startet mit «Jetzt spielen»', async () => {
    const onStart = vi.fn()
    render(<Landing categories={catalog} onStart={onStart} />)
    expect(screen.getByRole('heading', { level: 1, name: /Wer weiss mehr\?/ })).toBeInTheDocument()
    expect(screen.getByText('Kategorien')).toBeInTheDocument()
    await userEvent.setup().click(screen.getAllByRole('button', { name: 'Jetzt spielen' })[0])
    expect(onStart).toHaveBeenCalled()
  })

  it('zeigt alle Kategorien im Laufband', () => {
    render(<Landing categories={catalog} onStart={vi.fn()} />)
    const band = screen.getByRole('list', { name: 'Alle Kategorien' })
    for (const c of catalog) expect(band).toHaveTextContent(c.name)
  })

  it('spielt im Beispiel nacheinander verschiedene Fragetypen vor', () => {
    vi.useFakeTimers()
    render(<Landing categories={catalog} onStart={vi.fn()} />)
    const hero = screen.getByRole('region', { name: /Wer weiss mehr/ })
    const first = within(hero).getByRole('img', { name: /^Beispiel:/ }).getAttribute('aria-label')
    act(() => vi.advanceTimersByTime(5000))
    expect(within(hero).getByRole('img', { name: /^Beispiel:/ }).getAttribute('aria-label')).not.toBe(first)
  })

  it('hält das Beispiel bei reduzierter Bewegung an', () => {
    vi.useFakeTimers()
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q }) as MediaQueryList)
    render(<Landing categories={catalog} onStart={vi.fn()} />)
    const hero = screen.getByRole('region', { name: /Wer weiss mehr/ })
    const first = within(hero).getByRole('img', { name: /^Beispiel:/ }).getAttribute('aria-label')
    act(() => vi.advanceTimersByTime(9000))
    expect(within(hero).getByRole('img', { name: /^Beispiel:/ }).getAttribute('aria-label')).toBe(first)
  })

  it('hält das Beispiel an, solange es nicht sichtbar ist', () => {
    vi.useFakeTimers()
    // Beobachter, der nie «sichtbar» meldet
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    )
    render(<Landing categories={catalog} onStart={vi.fn()} />)
    const hero = screen.getByRole('region', { name: /Wer weiss mehr/ })
    const first = within(hero).getByRole('img', { name: /^Beispiel:/ }).getAttribute('aria-label')
    act(() => vi.advanceTimersByTime(9000))
    expect(within(hero).getByRole('img', { name: /^Beispiel:/ }).getAttribute('aria-label')).toBe(first)
  })

  describe('Spielarten', () => {
    it('wechselt die Spielart per Klick', async () => {
      render(<Landing categories={catalog} onStart={vi.fn()} />)
      const tabs = screen.getByRole('tablist', { name: 'Spielarten' })
      expect(within(tabs).getAllByRole('tab').map((t) => t.textContent)).toEqual([
        'Zuordnen',
        'Karte',
        'Reihenfolge',
        'Bilder',
      ])
      expect(screen.getByRole('tab', { name: 'Zuordnen' })).toHaveAttribute('aria-selected', 'true')

      await userEvent.setup().click(screen.getByRole('tab', { name: 'Karte' }))
      expect(screen.getByRole('tab', { name: 'Karte' })).toHaveAttribute('aria-selected', 'true')
      expect(screen.getByRole('tab', { name: 'Zuordnen' })).toHaveAttribute('aria-selected', 'false')
      const panel = screen.getByRole('tabpanel', { name: 'Karte' })
      expect(panel).toHaveTextContent(/Nadel/)
      expect(within(panel).getByRole('img', { name: /Wo liegt Bern/ })).toBeInTheDocument()
    })

    it('lässt sich mit den Pfeiltasten, Home und End bedienen', async () => {
      const user = userEvent.setup()
      render(<Landing categories={catalog} onStart={vi.fn()} />)
      await user.click(screen.getByRole('tab', { name: 'Zuordnen' }))
      await user.keyboard('{ArrowRight}')
      expect(screen.getByRole('tab', { name: 'Karte' })).toHaveAttribute('aria-selected', 'true')
      expect(screen.getByRole('tab', { name: 'Karte' })).toHaveFocus()
      expect(screen.getByRole('tabpanel', { name: 'Karte' })).toHaveTextContent(/Nadel/)

      await user.keyboard('{End}')
      expect(screen.getByRole('tab', { name: 'Bilder' })).toHaveAttribute('aria-selected', 'true')
      expect(screen.getByRole('tabpanel', { name: 'Bilder' })).toHaveTextContent(/Umrisse/)

      await user.keyboard('{ArrowRight}')
      expect(screen.getByRole('tab', { name: 'Zuordnen' })).toHaveAttribute('aria-selected', 'true')

      await user.keyboard('{ArrowLeft}')
      expect(screen.getByRole('tab', { name: 'Bilder' })).toHaveAttribute('aria-selected', 'true')

      await user.keyboard('{Home}')
      expect(screen.getByRole('tab', { name: 'Zuordnen' })).toHaveAttribute('aria-selected', 'true')
      // Nur der gewählte Reiter ist per Tab-Taste erreichbar
      expect(screen.getByRole('tab', { name: 'Karte' })).toHaveAttribute('tabindex', '-1')
    })
  })

  describe('Mit Freunden', () => {
    it('zeigt die drei Schritte als Reihenfolge', () => {
      render(<Landing categories={catalog} onStart={vi.fn()} />)
      const steps = screen.getByRole('list', { name: 'Drei Schritte' })
      expect(within(steps).getAllByRole('listitem')).toHaveLength(3)
      expect(steps).toHaveTextContent('Raum erstellen')
    })

    it('zeigt je nach Spielart gleichzeitige Antworten oder wer dran ist', async () => {
      render(<Landing categories={catalog} onStart={vi.fn()} />)
      expect(screen.getByRole('radio', { name: 'Alle gleichzeitig' })).toBeChecked()
      expect(screen.queryByText('Du bist dran')).not.toBeInTheDocument()
      expect(screen.getByText(/Alle antworten gleichzeitig/)).toBeInTheDocument()

      await userEvent.setup().click(screen.getByRole('radio', { name: 'Abwechselnd' }))
      expect(screen.getByRole('radio', { name: 'Abwechselnd' })).toBeChecked()
      expect(screen.getByText('Du bist dran')).toBeInTheDocument()
      expect(screen.getByText(/die anderen schauen zu und tippen mit/)).toBeInTheDocument()
    })

    it('zeigt in beiden Spielarten den Fortschritt der Runde', () => {
      render(<Landing categories={catalog} onStart={vi.fn()} />)
      expect(screen.getByText(/Frage \d+ von 10/)).toBeInTheDocument()
      fireEvent.click(screen.getByRole('radio', { name: 'Abwechselnd' }))
      expect(screen.getByText(/Frage \d+ von 10/)).toBeInTheDocument()
    })

    it('zeigt bei reduzierter Bewegung ein fertiges Standbild', () => {
      vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q }) as MediaQueryList)
      render(<Landing categories={catalog} onStart={vi.fn()} />)
      fireEvent.click(screen.getByRole('radio', { name: 'Abwechselnd' }))
      expect(screen.getAllByText('Altdorf')).toHaveLength(3)
    })

    it('gibt den Zug im Wechselmodus weiter', () => {
      vi.useFakeTimers()
      render(<Landing categories={catalog} onStart={vi.fn()} />)
      fireEvent.click(screen.getByRole('radio', { name: 'Abwechselnd' }))
      expect(screen.getAllByText('Lea ist dran').length).toBeGreaterThan(0)
      act(() => vi.advanceTimersByTime(8000))
      expect(screen.queryAllByText('Lea ist dran')).toHaveLength(0)
    })
  })

  describe('Einblenden beim Scrollen', () => {
    it('zeigt ohne IntersectionObserver alles sofort', () => {
      vi.stubGlobal('IntersectionObserver', undefined)
      const { container } = render(<Landing categories={catalog} onStart={vi.fn()} />)
      expect(container.querySelectorAll('.scroll-reveal:not(.is-in)')).toHaveLength(0)
      expect(screen.getByRole('heading', { name: 'Vier Arten zu rätseln' })).toBeInTheDocument()
    })

    it('blendet Abschnitte ein, sobald sie sichtbar werden', () => {
      const observers: { cb: IntersectionObserverCallback; els: Element[] }[] = []
      vi.stubGlobal(
        'IntersectionObserver',
        class {
          els: Element[] = []
          constructor(cb: IntersectionObserverCallback) {
            observers.push({ cb, els: this.els })
          }
          observe(el: Element) {
            this.els.push(el)
          }
          unobserve() {}
          disconnect() {}
        },
      )
      const { container } = render(<Landing categories={catalog} onStart={vi.fn()} />)
      const pending = container.querySelectorAll('.scroll-reveal:not(.is-in)')
      expect(pending.length).toBeGreaterThan(0)
      // Der Hero wird nie versteckt
      expect(screen.getByRole('region', { name: /Wer weiss mehr/ })).not.toHaveClass('scroll-reveal')

      act(() => {
        for (const o of observers) {
          o.cb(
            o.els.map((target) => ({ target, isIntersecting: true }) as unknown as IntersectionObserverEntry),
            {} as IntersectionObserver,
          )
        }
      })
      expect(container.querySelectorAll('.scroll-reveal:not(.is-in)')).toHaveLength(0)
    })

    it('zeigt bei reduzierter Bewegung alles sofort', () => {
      vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q }) as MediaQueryList)
      const { container } = render(<Landing categories={catalog} onStart={vi.fn()} />)
      expect(container.querySelectorAll('.scroll-reveal:not(.is-in)')).toHaveLength(0)
    })
  })

  it('macht die Kopfzeile beim Scrollen zu einem festen Balken', () => {
    render(<Landing categories={catalog} onStart={vi.fn()} />)
    const header = screen.getByRole('banner')
    expect(header).not.toHaveClass('is-scrolled')
    act(() => {
      Object.defineProperty(window, 'scrollY', { value: 40, configurable: true })
      window.dispatchEvent(new Event('scroll'))
    })
    expect(header).toHaveClass('is-scrolled')
    act(() => {
      Object.defineProperty(window, 'scrollY', { value: 0, configurable: true })
      window.dispatchEvent(new Event('scroll'))
    })
    expect(header).not.toHaveClass('is-scrolled')
  })
})
