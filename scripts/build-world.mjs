// Erzeugt src/content/world.ts aus den Natural-Earth-Daten (world-atlas, 1:110 Mio., gemeinfrei).
// Einmal ausführen mit: node scripts/build-world.mjs
// Antarktis und sehr kleine Inseln fallen weg; Koordinaten auf 1 Dezimale gerundet (ca. 10 km).
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { feature, mesh } from 'topojson-client'

const require = createRequire(import.meta.url)
const topo = JSON.parse(readFileSync(require.resolve('world-atlas/land-110m.json'), 'utf8'))
const land = feature(topo, topo.objects.land)

// Ringe über die Datumsgrenze (Russland, Fidschi) bekommen fortlaufende Längen statt eines
// Sprungs von +180 auf -180; sonst zöge die Karte einen Strich quer über die Welt.
// Was über 180° hinausragt, schneidet die Karte ab.
function unwrap(ring) {
  let shift = 0
  const out = ring.map(([lon, lat], i) => {
    if (i > 0) {
      const prev = ring[i - 1][0]
      if (lon - prev > 180) shift -= 360
      else if (prev - lon > 180) shift += 360
    }
    return [lon + shift, lat]
  })
  // Ganzen Ring zurückschieben, falls seine Mitte ausserhalb von -180..180 gelandet ist
  const mean = out.reduce((sum, [lon]) => sum + lon, 0) / out.length
  const back = mean > 180 ? -360 : mean < -180 ? 360 : 0
  return out.map(([lon, lat]) => [lon + back, lat])
}

const polygons = []
for (const f of land.features) {
  const geom = f.geometry
  const parts = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates
  for (const polygon of parts) {
    const ring = polygon[0]
    if (ring.every(([, lat]) => lat < -56)) continue // Antarktis
    if (ring.length < 6) continue // Kleinstinseln
    polygons.push(unwrap(ring).map(([lon, lat]) => [Math.round(lat * 10) / 10, Math.round(lon * 10) / 10]))
  }
}

// Landesgrenzen (nur Linien zwischen zwei Ländern) zur Orientierung auf der Weltkarte
const countries = JSON.parse(readFileSync(require.resolve('world-atlas/countries-110m.json'), 'utf8'))
const borderMesh = mesh(countries, countries.objects.countries, (a, b) => a !== b)
const round = ([lon, lat]) => [Math.round(lat * 10) / 10, Math.round(lon * 10) / 10]
const borders = borderMesh.coordinates
  .filter((line) => line.some(([, lat]) => lat > -56))
  .map((line) => unwrap(line).map(round))

const body = polygons.map((p) => '  ' + JSON.stringify(p)).join(',\n')
const borderBody = borders.map((b) => '  ' + JSON.stringify(b)).join(',\n')
writeFileSync(
  new URL('../src/content/world.ts', import.meta.url),
  `// Generiert von scripts/build-world.mjs aus world-atlas (Natural Earth, gemeinfrei). Nicht von Hand ändern.\n` +
    `// Landflächen der Welt als [Breite, Länge]-Ringe, ohne Antarktis.\n` +
    `export const worldLand: [number, number][][] = [\n${body},\n]\n\n` +
    `// Landesgrenzen als offene Linien [Breite, Länge]\n` +
    `export const worldBorders: [number, number][][] = [\n${borderBody},\n]\n`,
)
console.log(`${polygons.length} Landflächen, ${borders.length} Grenzlinien`)
