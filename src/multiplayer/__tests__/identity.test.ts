import { describe, expect, it } from 'vitest'
import { createRng } from '../../domain/random'
import { loadIdentity, PLAYER_COLORS, saveIdentity, validateName } from '../identity'

describe('identity', () => {
  it('ist leer, solange niemand angemeldet ist', () => {
    window.localStorage.clear()
    expect(loadIdentity(window.localStorage)).toBeNull()
  })

  it('speichert Name und Farbe mit stabiler ID', () => {
    window.localStorage.clear()
    const first = saveIdentity(window.localStorage, { name: ' Anna ', color: PLAYER_COLORS[2] }, createRng(1))
    expect(first.name).toBe('Anna')
    const second = saveIdentity(window.localStorage, { name: 'Anna B.', color: PLAYER_COLORS[0] }, createRng(2))
    expect(second.id).toBe(first.id)
    expect(loadIdentity(window.localStorage)).toEqual(second)
  })

  it('prüft den Namen', () => {
    expect(validateName('')).toBe('Bitte gib einen Namen ein.')
    expect(validateName('  ')).toBe('Bitte gib einen Namen ein.')
    expect(validateName('x'.repeat(21))).toBe('Höchstens 20 Zeichen.')
    expect(validateName('Flavio')).toBeNull()
  })

  it('übersteht kaputte Daten', () => {
    window.localStorage.setItem('gipfeliiq.player', '{kaputt')
    expect(loadIdentity(window.localStorage)).toBeNull()
  })
})
