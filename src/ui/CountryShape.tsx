import { useMemo } from 'react'
import { countryShapes } from '../content/country-shapes'

interface Props {
  country: string
  label: string
  size?: number
}

const BOX = 100
const PAD = 3

/** Umriss eines Landes als Bild, auf die Box eingepasst (nicht massstabsgetreu zwischen Ländern). */
export function CountryShape({ country, label, size = 120 }: Props) {
  const d = useMemo(() => {
    const rings = countryShapes[country] ?? []
    const lats = rings.flat().map(([lat]) => lat)
    // Längengrade schrumpfen zum Pol hin: mit dem Kosinus der mittleren Breite ausgleichen
    const k = Math.cos((((Math.min(...lats) + Math.max(...lats)) / 2) * Math.PI) / 180)
    const pts = rings.map((ring) => ring.map(([lat, lon]) => [lon * k, -lat] as const))
    const xs = pts.flat().map(([x]) => x)
    const ys = pts.flat().map(([, y]) => y)
    const minX = Math.min(...xs)
    const minY = Math.min(...ys)
    const scale = (BOX - 2 * PAD) / Math.max(Math.max(...xs) - minX, Math.max(...ys) - minY)
    const offX = (BOX - (Math.max(...xs) - minX) * scale) / 2
    const offY = (BOX - (Math.max(...ys) - minY) * scale) / 2
    return pts
      .map((ring) => ring.map(([x, y], i) => `${i ? 'L' : 'M'}${(offX + (x - minX) * scale).toFixed(1)} ${(offY + (y - minY) * scale).toFixed(1)}`).join('') + 'Z')
      .join('')
  }, [country])

  return (
    <svg className="country-shape" viewBox={`0 0 ${BOX} ${BOX}`} width={size} height={size} role="img" aria-label={label}>
      <path d={d} />
    </svg>
  )
}
