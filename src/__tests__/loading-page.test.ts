import { describe, expect, it } from 'vitest'
import html from '../../index.html?raw'

// Die Ladeseite steht direkt in index.html, damit sie sofort erscheint (vor dem grossen JavaScript-Paket).
// React ersetzt sie beim ersten Rendern.

describe('Ladeseite', () => {
  it('zeigt im leeren #root eine Ladeanzeige mit Text für Screenreader', () => {
    const root = html.slice(html.indexOf('<div id="root">'), html.indexOf('</body>'))
    expect(root).toMatch(/role="status"/)
    expect(root).toMatch(/Lädt/)
  })

  it('bewegt sich nicht, wenn weniger Bewegung gewünscht ist', () => {
    expect(html).toMatch(/prefers-reduced-motion/)
  })
})
