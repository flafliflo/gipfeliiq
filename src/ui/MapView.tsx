import { useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import type { PlaceQuestion } from '../content/types'
import { createProjection, distanceKm, pointsForDistance, type Point } from '../domain/geo'
import { Feedback } from './Feedback'

export interface Lake {
  name: string
  outline: [number, number][]
}

interface Props {
  question: PlaceQuestion
  outline: [number, number][]
  lakes: Lake[]
  onDone: (points: number) => void
  categoryName: string
  /** Multiplayer-Modus: Punkte sofort beim Prüfen melden, kein Weiter-Knopf */
  live?: boolean
  onChecked?: (points: number) => void
}

const WIDTH = 1000
const STEP = 12

function toPath(points: Point[]): string {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + 'Z'
}

export function MapView({ question, outline, lakes, onDone, categoryName, live, onChecked }: Props) {
  const projection = useMemo(() => createProjection(outline, WIDTH, 24), [outline])
  const svgRef = useRef<SVGSVGElement>(null)
  const [cursor, setCursor] = useState<Point>({ x: WIDTH / 2, y: projection.height / 2 })
  const [guess, setGuess] = useState<Point | null>(null)
  const [focused, setFocused] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const borderPath = useMemo(() => toPath(outline.map(([lat, lon]) => projection.toXY({ lat, lon }))), [outline, projection])
  const lakePaths = useMemo(
    () => lakes.map((lake) => ({ name: lake.name, d: toPath(lake.outline.map(([lat, lon]) => projection.toXY({ lat, lon }))) })),
    [lakes, projection],
  )

  const solution = projection.toXY(question)
  const km = guess ? distanceKm(projection.toLatLon(guess), question) : 0
  const points = pointsForDistance(km)

  function onClick(e: MouseEvent<SVGSVGElement>) {
    if (submitted || !svgRef.current) return
    const rect = svgRef.current.getBoundingClientRect()
    if (rect.width === 0) return
    const point = {
      x: ((e.clientX - rect.left) / rect.width) * WIDTH,
      y: ((e.clientY - rect.top) / rect.height) * projection.height,
    }
    setCursor(point)
    setGuess(point)
  }

  function onKeyDown(e: KeyboardEvent<SVGSVGElement>) {
    if (submitted) return
    const step = e.shiftKey ? STEP * 4 : STEP
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }
    if (moves[e.key]) {
      e.preventDefault()
      const [dx, dy] = moves[e.key]
      setCursor((c) => ({
        x: Math.min(WIDTH, Math.max(0, c.x + dx)),
        y: Math.min(projection.height, Math.max(0, c.y + dy)),
      }))
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setGuess(cursor)
    }
  }

  return (
    <section className="question" aria-labelledby="q-title">
      <p className="question-category">{categoryName}</p>
      <h2 id="q-title" className="question-title">
        Wo liegt «{question.name}»?
      </h2>
      <p className="question-hint">{question.hint}</p>

      <svg
        ref={svgRef}
        className="map"
        viewBox={`0 0 ${WIDTH} ${projection.height.toFixed(0)}`}
        role="application"
        aria-label="Karte der Schweiz. Antippen oder mit den Pfeiltasten zielen und mit Enter setzen."
        tabIndex={0}
        onClick={onClick}
        onKeyDown={onKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        <path d={borderPath} className="map-land" />
        {lakePaths.map((lake) => (
          <path key={lake.name} d={lake.d} className="map-lake" />
        ))}
        {focused && !submitted && (
          <g className="map-cursor" aria-hidden>
            <line x1={cursor.x - 18} x2={cursor.x + 18} y1={cursor.y} y2={cursor.y} />
            <line x1={cursor.x} x2={cursor.x} y1={cursor.y - 18} y2={cursor.y + 18} />
          </g>
        )}
        {submitted && guess && (
          <>
            <line x1={guess.x} y1={guess.y} x2={solution.x} y2={solution.y} className="map-distance" />
            <circle cx={solution.x} cy={solution.y} r={11} className="map-solution" />
          </>
        )}
        {guess && <circle cx={guess.x} cy={guess.y} r={10} className="map-guess" />}
      </svg>

      {submitted ? (
        <Feedback
          message={`${Math.round(km)} km daneben`}
          points={points}
          live={live} onNext={() => onDone(points)}
        />
      ) : (
        <div className="actions">
          <p className="hint">{guess ? 'Passt? Dann abgeben, oder neu antippen.' : 'Tippe auf die Karte, wo du den Ort vermutest.'}</p>
          <button type="button" className="btn btn-primary" disabled={!guess} onClick={() => {
              setSubmitted(true)
              onChecked?.(points)
            }}>
            Tipp abgeben
          </button>
        </div>
      )}
    </section>
  )
}
