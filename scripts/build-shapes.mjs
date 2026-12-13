// Erzeugt src/content/country-shapes.ts: Umrisse ausgewählter Länder für Bildfragen („Welches Land ist das?“).
// Quelle: world-atlas (Natural Earth 1:110 Mio., gemeinfrei). Einmal ausführen: node scripts/build-shapes.mjs
// Bewusst weggelassen: Länder mit umstrittenen Grenzen in den Daten (z. B. Indien, Pakistan, China, Marokko,
// Israel, Serbien, Zypern, Ukraine, Russland), damit das Quiz keine politische Position bezieht.
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { feature } from 'topojson-client'

const require = createRequire(import.meta.url)
const topo = require('world-atlas/countries-110m.json')

// Englischer Name in den Daten → deutscher Name im Quiz
const NAMES = {
  Italy: 'Italien', France: 'Frankreich', Spain: 'Spanien', Portugal: 'Portugal', Germany: 'Deutschland',
  Switzerland: 'Schweiz', Austria: 'Österreich', 'United Kingdom': 'Vereinigtes Königreich', Ireland: 'Irland',
  Norway: 'Norwegen', Sweden: 'Schweden', Finland: 'Finnland', Iceland: 'Island', Greece: 'Griechenland',
  Poland: 'Polen', Turkey: 'Türkei', Denmark: 'Dänemark', Netherlands: 'Niederlande', Belgium: 'Belgien',
  Czechia: 'Tschechien', Hungary: 'Ungarn', Romania: 'Rumänien', Bulgaria: 'Bulgarien', Croatia: 'Kroatien',
  Egypt: 'Ägypten', 'South Africa': 'Südafrika', Madagascar: 'Madagaskar', Nigeria: 'Nigeria', Ethiopia: 'Äthiopien',
  Libya: 'Libyen', Kenya: 'Kenia', Namibia: 'Namibia',
  Japan: 'Japan', Mongolia: 'Mongolei', Thailand: 'Thailand', Vietnam: 'Vietnam', 'Saudi Arabia': 'Saudi-Arabien',
  Iran: 'Iran', Kazakhstan: 'Kasachstan', 'Sri Lanka': 'Sri Lanka', 'South Korea': 'Südkorea',
  Australia: 'Australien', 'New Zealand': 'Neuseeland',
  Canada: 'Kanada', 'United States of America': 'USA', Mexico: 'Mexiko', Cuba: 'Kuba', Brazil: 'Brasilien',
  Argentina: 'Argentinien', Chile: 'Chile', Peru: 'Peru', Colombia: 'Kolumbien', Venezuela: 'Venezuela', Bolivia: 'Bolivien',
}

const ringArea = (ring) => Math.abs(ring.reduce((a, [x1, y1], i) => {
  const [x2, y2] = ring[(i + 1) % ring.length]
  return a + x1 * y2 - x2 * y1
}, 0)) / 2
const bbox = (ring) => {
  const xs = ring.map(([x]) => x), ys = ring.map(([, y]) => y)
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) }
}
const centre = (ring) => {
  const b = bbox(ring)
  return [(b.minX + b.maxX) / 2, (b.minY + b.maxY) / 2]
}

const shapes = {}
for (const f of feature(topo, topo.objects.countries).features) {
  const name = NAMES[f.properties.name]
  if (!name) continue
  const g = f.geometry
  const rings = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).map((p) => p[0])
  const main = rings.reduce((a, b) => (ringArea(b) > ringArea(a) ? b : a))
  const b = bbox(main)
  const padX = (b.maxX - b.minX) * 0.25, padY = (b.maxY - b.minY) * 0.25
  // Nur Teile nahe beim Hauptgebiet (ohne Alaska, Hawaii, Französisch-Guayana, Spitzbergen …)
  const near = rings.filter((r) => {
    const [x, y] = centre(r)
    return x >= b.minX - padX && x <= b.maxX + padX && y >= b.minY - padY && y <= b.maxY + padY
  })
  shapes[name] = near.map((r) => r.map(([lon, lat]) => [Math.round(lat * 100) / 100, Math.round(lon * 100) / 100]))
}

const missing = Object.values(NAMES).filter((n) => !shapes[n])
if (missing.length) throw new Error('Fehlende Länder: ' + missing.join(', '))
const body = Object.entries(shapes)
  .sort(([a], [b]) => a.localeCompare(b, 'de'))
  .map(([name, rings]) => `  ${JSON.stringify(name)}: ${JSON.stringify(rings)}`)
  .join(',\n')
writeFileSync(
  new URL('../src/content/country-shapes.ts', import.meta.url),
  `// Generiert von scripts/build-shapes.mjs aus world-atlas (Natural Earth, gemeinfrei). Nicht von Hand ändern.\n` +
    `// Umrisse als [Breite, Länge]-Ringe, nur das Hauptgebiet jedes Landes.\n` +
    `export const countryShapes: Record<string, [number, number][][]> = {\n${body},\n}\n`,
)
console.log(Object.keys(shapes).length + ' Länder')
