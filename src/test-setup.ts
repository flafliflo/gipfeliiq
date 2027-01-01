// Erweitert expect um DOM-Matcher wie toBeInTheDocument und räumt nach jedem Test auf
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => cleanup())

// jsdom kann nicht scrollen. Neue Chrome-Versionen geben hier ein Promise zurück; gibt ein Effekt
// es weiter, hält React es für die Aufräumfunktion und stürzt ab.
window.scrollTo = (() => Promise.resolve()) as unknown as typeof window.scrollTo

HTMLDialogElement.prototype.showModal ??= function () {
  this.open = true
  this.onkeydown = event => {
    if (event.key === 'Escape' && this.dispatchEvent(new Event('cancel', { cancelable: true }))) this.close()
  }
  this.querySelector('button')?.focus()
}
HTMLDialogElement.prototype.close ??= function () { this.open = false }
