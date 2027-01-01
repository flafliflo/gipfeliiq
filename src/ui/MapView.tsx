import { useAutoSubmit } from './useAutoSubmit'
import { Minus, Plus } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { GameMap } from '../content/maps'
import type { PlaceQuestion } from '../content/types'
import { distanceKm, pointsForDistance, type Point } from '../domain/geo'
import type { AnswerDetail } from '../domain/room'
import { fitView, fullView, panView, toMapPoint, zoomView, type View } from '../domain/viewport'
import { Feedback } from './Feedback'
import { mapGeometry } from './map-geometry'

interface Props {
  question: PlaceQuestion
  map: GameMap
  onDone: (points: number) => void
  categoryName: string
  /** Im Raum: kurz vorher wird Angefangenes von selbst abgegeben */
  deadline?: number | null
  /** Multiplayer-Modus: Punkte sofort beim Prüfen melden, kein Weiter-Knopf */
  live?: boolean
  onChecked?: (points: number, detail: AnswerDetail) => void
  /** Zwischenstand bei jedem neuen Tipp (Zuschauer im Modus „abwechselnd“) */
  onDraft?: (detail: AnswerDetail) => void
}

const STEP = 12
const ZOOM_STEP = 1.6
/** Ab so vielen Pixeln Bewegung ist es Verschieben statt Antippen */
const DRAG_THRESHOLD = 6

export function MapView({ question, map, onDone, categoryName, live, deadline, onChecked, onDraft }: Props) {
  const geo = useMemo(() => mapGeometry(map), [map])
  const { projection } = geo
  const width = projection.width
  const height = projection.height
  const svgRef = useRef<SVGSVGElement>(null)
  const [view, setView] = useState<View>(() => fullView(width, height))
  const [cursor, setCursor] = useState<Point>({ x: width / 2, y: height / 2 })
  const [guess, setGuess] = useState<Point | null>(null)
  const [focused, setFocused] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  // Laufende Zeiger (Maus/Finger) für Verschieben und Zwei-Finger-Zoom
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef<{ moved: boolean; pinch: number | null }>({ moved: false, pinch: null })

  const zoom = view.w / width
  const toDetail = (p: Point): AnswerDetail => ({ kind: 'place', ...projection.toLatLon(p) })
  const solution = projection.toXY(question)
  const km = guess ? distanceKm(projection.toLatLon(guess), question) : 0
  const points = pointsForDistance(km, map.maxKm)

  function submit() {
    if (guess) onChecked?.(points, toDetail(guess))
  }
  useAutoSubmit(deadline, !submitted && !!guess, submit)

  function setTip(p: Point) {
    setGuess(p)
    onDraft?.(toDetail(p))
  }

  /** Bildschirmposition → Kartenkoordinaten im aktuellen Ausschnitt */
  function fromClient(clientX: number, clientY: number): Point | null {
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return null
    return toMapPoint(view, (clientX - rect.left) / rect.width, (clientY - rect.top) / rect.height)
  }

  function zoomBy(factor: number, at: Point = { x: view.x + view.w / 2, y: view.y + view.h / 2 }) {
    setView((v) => zoomView(v, factor, at, width, height))
  }

  // Mausrad zoomt zur Mausposition. Eigener Listener (nicht passiv), damit die Seite nicht mitscrollt.
  const viewRef = useRef(view)
  useEffect(() => {
    viewRef.current = view
  }, [view])
  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    function onWheel(e: globalThis.WheelEvent) {
      const rect = svg!.getBoundingClientRect()
      if (rect.width === 0) return
      e.preventDefault()
      const at = toMapPoint(viewRef.current, (e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height)
      const factor = e.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP
      setView((v) => zoomView(v, factor, at, width, height))
    }
    svg.addEventListener('wheel', onWheel, { passive: false })
    return () => svg.removeEventListener('wheel', onWheel)
  }, [width, height])

  function onPointerDown(e: PointerEvent<SVGSVGElement>) {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    gesture.current = { moved: false, pinch: null }
    svgRef.current?.setPointerCapture?.(e.pointerId)
  }

  function onPointerMove(e: PointerEvent<SVGSVGElement>) {
    const last = pointers.current.get(e.pointerId)
    const rect = svgRef.current?.getBoundingClientRect()
    if (!last || !rect || rect.width === 0) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const all = [...pointers.current.values()]
    if (all.length === 2) {
      // Zwei Finger: Abstand ändert sich → zoomen um die Mitte
      const dist = Math.hypot(all[0].x - all[1].x, all[0].y - all[1].y)
      const prev = gesture.current.pinch
      gesture.current = { moved: true, pinch: dist }
      const mid = fromClient((all[0].x + all[1].x) / 2, (all[0].y + all[1].y) / 2)
      if (prev && mid) zoomBy(dist / prev, mid)
      return
    }
    const dx = e.clientX - last.x
    const dy = e.clientY - last.y
    if (!gesture.current.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) {
      pointers.current.set(e.pointerId, last) // noch kein Verschieben: Startpunkt behalten
      return
    }
    gesture.current.moved = true
    const scale = view.w / rect.width
    setView((v) => panView(v, -dx * scale, -dy * scale, width, height))
  }

  function onPointerUp(e: PointerEvent<SVGSVGElement>) {
    const wasTap = !gesture.current.moved && pointers.current.size === 1
    pointers.current.delete(e.pointerId)
    if (!wasTap || submitted) return
    const point = fromClient(e.clientX, e.clientY)
    if (!point) return
    setCursor(point)
    setTip(point)
  }

  function onKeyDown(e: KeyboardEvent<SVGSVGElement>) {
    if (e.key === '+' || e.key === '=') {
      e.preventDefault()
      zoomBy(ZOOM_STEP, cursor)
      return
    }
    if (e.key === '-') {
      e.preventDefault()
      zoomBy(1 / ZOOM_STEP, cursor)
      return
    }
    if (submitted) return
    const step = (e.shiftKey ? STEP * 4 : STEP) * zoom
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
        x: Math.min(width, Math.max(0, c.x + dx)),
        y: Math.min(height, Math.max(0, c.y + dy)),
      }))
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setTip(cursor)
    }
  }

  // Punkte und Linien bleiben beim Zoomen gleich gross
  const r = 10 * zoom
  const isFull = view.w >= width

  return (
    <section className="question" aria-labelledby="q-title">
      <p className="question-category">{categoryName}</p>
      <h2 id="q-title" className="question-title">
        Wo liegt «{question.name}»?
      </h2>
      <p className="question-hint">{question.hint}</p>

      <div className="map-frame" style={{ maxWidth: (46 * width / height) + 'dvh' }}>
        <svg
          ref={svgRef}
          className="map"
          viewBox={`${view.x.toFixed(1)} ${view.y.toFixed(1)} ${view.w.toFixed(1)} ${view.h.toFixed(1)}`}
          role="application"
          aria-label={`${map.label}. Antippen oder mit den Pfeiltasten zielen und mit Enter setzen, mit Plus und Minus zoomen.`}
          tabIndex={0}
          style={{ ['--zoom' as string]: zoom }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={(e) => pointers.current.delete(e.pointerId)}
          onKeyDown={onKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        >
          <path d={geo.land} className="map-land" />
          {geo.borders && <path d={geo.borders} className="map-border" />}
          {geo.lakes.map((lake) => (
            <path key={lake.name} d={lake.d} className="map-lake" />
          ))}
          {focused && !submitted && (
            <g className="map-cursor" aria-hidden>
              <line x1={cursor.x - 1.8 * r} x2={cursor.x + 1.8 * r} y1={cursor.y} y2={cursor.y} />
              <line x1={cursor.x} x2={cursor.x} y1={cursor.y - 1.8 * r} y2={cursor.y + 1.8 * r} />
            </g>
          )}
          {submitted && guess && (
            <>
              <line x1={guess.x} y1={guess.y} x2={solution.x} y2={solution.y} className="map-distance" />
              <circle cx={solution.x} cy={solution.y} r={r * 1.1} className="map-solution" />
            </>
          )}
          {guess && <circle cx={guess.x} cy={guess.y} r={r} className="map-guess" />}
        </svg>
      </div>

      {submitted ? (
        <Feedback message={`${Math.round(km)} km daneben`} points={points} live={live} onNext={() => onDone(points)} />
      ) : (
        <div className="actions">
          <div className="map-zoom">
            <button type="button" className="icon-btn" aria-label="Karte vergrössern" disabled={view.w <= width / 8 + 0.5} onClick={() => zoomBy(ZOOM_STEP)}>
              <Plus aria-hidden size={20} />
            </button>
            <button type="button" className="icon-btn" aria-label="Karte verkleinern" disabled={isFull} onClick={() => zoomBy(1 / ZOOM_STEP)}>
              <Minus aria-hidden size={20} />
            </button>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!guess}
            onClick={() => {
              setSubmitted(true)
              submit()
              // Nach dem Abgeben Tipp und Lösung zusammen zeigen
              if (guess) setView(fitView([guess, solution], width, height, 60, question.map === 'world' ? 4 : 3))
            }}
          >
            Tipp abgeben
          </button>
        </div>
      )}
    </section>
  )
}
