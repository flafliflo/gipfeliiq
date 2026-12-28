import { Check } from 'lucide-react'
import { useMemo } from 'react'
import { italy } from '../../content/italy'
import { swissMap } from '../../content/swiss-map'
import { distanceKm, pointsForDistance } from '../../domain/geo'
import { Outline } from '../Outline'
import { mapGeometry } from '../map-geometry'

/** Kleine, selbst ablaufende Beispiele der Fragetypen (Hero-Karte und Spielarten) */

export type Scene = 'map' | 'shape' | 'emoji' | 'order' | 'match'

export function SceneView({ scene }: { scene: Scene }) {
  switch (scene) {
    case 'map':
      return <MapScene />
    case 'shape':
      return <ShapeScene />
    case 'emoji':
      return <EmojiScene />
    case 'order':
      return <OrderScene />
    case 'match':
      return <MatchScene />
  }
}

function ShapeScene() {
  return (
    <div className="scene" role="img" aria-label="Beispiel: Welches Land ist das? Italien, richtig.">
      <p className="scene-q">Welches Land ist das?</p>
      <div className="scene-shape">
        <Outline rings={italy} label="Umriss" size={130} />
      </div>
      <div className="scene-chips">
        <span className="demo-chip">Spanien</span>
        <span className="demo-chip is-pick">
          Italien <Check aria-hidden size={16} />
        </span>
        <span className="demo-chip">Griechenland</span>
      </div>
    </div>
  )
}

function EmojiScene() {
  return (
    <div className="scene" role="img" aria-label="Beispiel: Emoji-Rätsel Käse und Caquelon ist Fondue, richtig.">
      <p className="scene-q">Welche Spezialität?</p>
      <p className="scene-emoji">🧀🫕</p>
      <div className="scene-chips">
        <span className="demo-chip">Raclette</span>
        <span className="demo-chip is-pick">
          Fondue <Check aria-hidden size={16} />
        </span>
        <span className="demo-chip">Rösti</span>
      </div>
    </div>
  )
}

const PEAKS = [
  { name: 'Rigi', m: 1798 },
  { name: 'Pilatus', m: 2128 },
  { name: 'Säntis', m: 2502 },
  { name: 'Eiger', m: 3967 },
]

function OrderScene() {
  return (
    <div className="scene" role="img" aria-label="Beispiel: Berge nach Höhe sortieren: Rigi, Pilatus, Säntis, Eiger.">
      <p className="scene-q">Sortiere nach Höhe</p>
      <ol className="scene-order">
        {PEAKS.map((p, i) => (
          <li key={p.name} style={{ ['--h' as string]: p.m / 3967, animationDelay: `${300 + i * 140}ms` }}>
            <span>{p.name}</span>
            <span className="scene-bar" />
            <span className="scene-m">{p.m} m</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

const PAIRS = [
  { canton: 'Graubünden', capital: 'Chur' },
  { canton: 'Tessin', capital: 'Bellinzona' },
  { canton: 'Wallis', capital: 'Sitten' },
]

function MatchScene() {
  return (
    <div
      className="scene"
      role="img"
      aria-label="Beispiel: Hauptorte zuordnen: Graubünden Chur, Tessin Bellinzona, Wallis Sitten."
    >
      <p className="scene-q">Ordne die Hauptorte zu</p>
      <ul className="scene-match">
        {PAIRS.map((p, i) => (
          <li key={p.canton}>
            <span className="scene-match-target">{p.canton}</span>
            <span className="scene-slot">
              <span className="demo-chip scene-match-chip" style={{ animationDelay: `${350 + i * 260}ms` }}>
                {p.capital} <Check aria-hidden size={14} />
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const BERN = { lat: 46.948, lon: 7.447 }
const TIP = { lat: 47.02, lon: 7.25 }

function MapScene() {
  const geo = useMemo(() => mapGeometry(swissMap), [])
  const target = geo.projection.toXY(BERN)
  const tip = geo.projection.toXY(TIP)
  const km = Math.round(distanceKm(TIP, BERN))
  const points = pointsForDistance(km, 150)
  return (
    <div className="scene" role="img" aria-label={`Beispiel: Wo liegt Bern? Tipp ${km} km daneben, ${points} Punkte.`}>
      <p className="scene-q">Wo liegt «Bern»?</p>
      <svg className="scene-map" viewBox={`0 0 ${geo.projection.width} ${geo.projection.height.toFixed(0)}`}>
        <path d={geo.land} className="scene-land" />
        {geo.lakes.map((l) => (
          <path key={l.name} d={l.d} className="scene-lake" />
        ))}
        <line x1={tip.x} y1={tip.y} x2={target.x} y2={target.y} className="scene-line" />
        <circle cx={target.x} cy={target.y} r={22} className="scene-target" />
        <g className="scene-pin" style={{ transformOrigin: `${tip.x}px ${tip.y}px` }}>
          <circle cx={tip.x} cy={tip.y} r={20} />
        </g>
      </svg>
      <p className="scene-score">
        {km} km daneben <strong>+{points}</strong>
      </p>
    </div>
  )
}
