import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'

/** Wünscht die Person weniger Bewegung? (ohne matchMedia, z. B. in Tests: nein) */
export function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Blendet ein Element einmal ein, sobald es ins Bild scrollt (Klasse `scroll-reveal`, dann `is-in`).
 * Ohne IntersectionObserver oder bei reduzierter Bewegung bleibt alles sofort sichtbar:
 * versteckt wird erst, wenn sicher ist, dass es auch wieder erscheint.
 */
export function useReveal<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null)
  // LayoutEffect: Klasse sitzt vor dem ersten Zeichnen, also kein Aufblitzen
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) return
    el.classList.add('scroll-reveal')
    const observer = new IntersectionObserver(
      (entries) => {
        // Auch einblenden, wenn das Element schon oberhalb liegt (z. B. nach einem Neuladen weiter unten)
        if (entries.some((e) => e.isIntersecting || (e.boundingClientRect && e.boundingClientRect.top < 0))) {
          el.classList.add('is-in')
          observer.disconnect()
        }
      },
      { threshold: 0.15 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return ref
}

/** Ist das Element gerade sichtbar? Ohne IntersectionObserver: immer ja. */
export function useInView(ref: RefObject<Element | null>): boolean {
  const [inView, setInView] = useState(typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return inView
}

/** Wurde die Seite mehr als `offset` Pixel gescrollt? */
export function useScrolled(offset = 8): boolean {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > offset)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [offset])
  return scrolled
}
