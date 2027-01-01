// Sichtbarer Ausschnitt der Karte (SVG-viewBox). Reine Funktionen, damit Zoom und Verschieben testbar sind.
import type { Point } from './geo'

export interface View {
  x: number
  y: number
  w: number
  h: number
}

export const MAX_ZOOM = 8

export function fullView(width: number, height: number): View {
  return { x: 0, y: 0, w: width, h: height }
}

function clamp(view: View, width: number, height: number): View {
  return {
    ...view,
    x: Math.min(Math.max(view.x, 0), width - view.w),
    y: Math.min(Math.max(view.y, 0), height - view.h),
  }
}

/** Zoomt um factor (> 1 = hinein) so, dass `at` an derselben Stelle im Bild bleibt. */
export function zoomView(view: View, factor: number, at: Point, width: number, height: number): View {
  const w = Math.min(width, Math.max(width / MAX_ZOOM, view.w / factor))
  const scale = w / view.w
  const h = view.h * scale
  return clamp({ x: at.x - (at.x - view.x) * scale, y: at.y - (at.y - view.y) * scale, w, h }, width, height)
}

/** Verschiebt den Ausschnitt um dx/dy Kartenpixel, ohne über den Rand hinaus. */
export function panView(view: View, dx: number, dy: number, width: number, height: number): View {
  return clamp({ ...view, x: view.x + dx, y: view.y + dy }, width, height)
}

/** Klickposition als Anteil (0–1) von Breite und Höhe des Bildes → Kartenkoordinaten. */
export function toMapPoint(view: View, fx: number, fy: number): Point {
  return { x: view.x + fx * view.w, y: view.y + fy * view.h }
}

/** Kleinster Ausschnitt (im Seitenverhältnis der Karte), der alle Punkte plus Rand zeigt. */
export function fitView(points: Point[], width: number, height: number, margin: number, maxZoom = MAX_ZOOM): View {
  const xs = points.map((p) => p.x)
  const ys = points.map((p) => p.y)
  const minX = Math.min(...xs) - margin
  const maxX = Math.max(...xs) + margin
  const minY = Math.min(...ys) - margin
  const maxY = Math.max(...ys) + margin
  const aspect = width / height
  let w = Math.max(maxX - minX, (maxY - minY) * aspect, width / maxZoom)
  w = Math.min(w, width)
  const h = w / aspect
  return clamp({ x: (minX + maxX) / 2 - w / 2, y: (minY + maxY) / 2 - h / 2, w, h }, width, height)
}
