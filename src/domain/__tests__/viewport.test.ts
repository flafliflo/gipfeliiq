import { describe, expect, it } from 'vitest'
import { fitView, fullView, panView, toMapPoint, zoomView } from '../viewport'

const full = fullView(1000, 500)

describe('viewport (Zoom und Verschieben der Karte)', () => {
  it('beginnt mit der ganzen Karte', () => {
    expect(full).toEqual({ x: 0, y: 0, w: 1000, h: 500 })
  })

  it('zoomt um einen Punkt, der Punkt bleibt an derselben Stelle', () => {
    const z = zoomView(full, 2, { x: 250, y: 125 }, 1000, 500)
    expect(z.w).toBe(500)
    expect(z.h).toBe(250)
    // 250/125 lag bei 25 % der Breite und Höhe und liegt dort immer noch
    expect((250 - z.x) / z.w).toBeCloseTo(0.25)
    expect((125 - z.y) / z.h).toBeCloseTo(0.25)
  })

  it('zoomt nicht weiter heraus als die ganze Karte und nicht mehr als 8-fach hinein', () => {
    expect(zoomView(full, 0.5, { x: 500, y: 250 }, 1000, 500)).toEqual(full)
    const deep = zoomView(full, 100, { x: 500, y: 250 }, 1000, 500)
    expect(deep.w).toBe(125)
  })

  it('verschiebt nur innerhalb der Karte', () => {
    const z = zoomView(full, 2, { x: 500, y: 250 }, 1000, 500)
    const moved = panView(z, -10_000, 0, 1000, 500)
    expect(moved.x).toBe(0)
    const right = panView(z, 10_000, 10_000, 1000, 500)
    expect(right.x).toBe(500)
    expect(right.y).toBe(250)
  })

  it('rechnet einen Klick (Anteil im Bild) in Kartenkoordinaten um', () => {
    const z = { x: 200, y: 100, w: 400, h: 200 }
    expect(toMapPoint(z, 0.5, 0.5)).toEqual({ x: 400, y: 200 })
  })

  it('passt den Ausschnitt so an, dass alle Punkte mit Rand sichtbar sind', () => {
    const v = fitView([{ x: 400, y: 200 }, { x: 450, y: 220 }], 1000, 500, 40)
    expect(v.x).toBeLessThanOrEqual(400 - 40)
    expect(v.x + v.w).toBeGreaterThanOrEqual(450 + 40)
    expect(v.w / v.h).toBeCloseTo(2)
    expect(v.w).toBeLessThan(1000)
    // weit auseinander: ganze Karte
    expect(fitView([{ x: 0, y: 0 }, { x: 1000, y: 500 }], 1000, 500, 40)).toEqual(fullView(1000, 500))
  })
})

it.each([3, 4])('zeigt auch bei Volltreffern Umgebung mit höchstens Zoom %i', zoom => {
  const tip = { x: 500, y: 250 }
  expect(fitView([tip, tip], 1000, 500, 20, zoom).w).toBeCloseTo(1000 / zoom)
})
