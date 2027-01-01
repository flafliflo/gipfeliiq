import { expect, it } from 'vitest'
import { formatValue } from '../format'

it.each([
  [1291, '', '1291'],
  [-490, '', '490 v. Chr.'],
  [-39, '°C', '-39 °C'],
])('zeigt %s %s lesbar an', (value, unit, text) => {
  expect(formatValue(value, unit)).toBe(text)
})
