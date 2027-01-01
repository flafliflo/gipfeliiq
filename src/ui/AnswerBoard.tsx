import { Check, X } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { mapFor, type GameMaps } from '../content/maps'
import { photos } from '../content/photos'
import { scoreOrder, solution } from '../domain/ordering'
import { distanceKm } from '../domain/geo'
import type { ResolvedQuestion } from '../domain/pick'
import type { AnswerDetail, Player } from '../domain/room'
import { fitView } from '../domain/viewport'
import { CountryShape } from './CountryShape'
import { mapGeometry } from './map-geometry'

export interface AnswerEntry {
  player: Player
  detail: AnswerDetail | null
}

interface Props {
  resolved: ResolvedQuestion
  maps: GameMaps
  entries: AnswerEntry[]
  /** Auflösung: Lösung und richtig/falsch zeigen. Sonst Zuschauen (nur Zwischenstand). */
  showSolution?: boolean
}

const colorOf = (p: Player) => `var(--player-${p.color}, var(--glacier))`

function Mark({ ok }: { ok: boolean }) {
  return ok ? <Check aria-hidden size={16} className="mark-right" /> : <X aria-hidden size={16} className="mark-wrong" />
}

/** Zeigt, was die Spieler geantwortet haben: Karte mit allen Tipps oder Tabelle pro Spieler. */
export function AnswerBoard({ resolved, maps, entries, showSolution = false }: Props) {
  if (resolved.kind === 'place') return <PlaceBoard resolved={resolved} maps={maps} entries={entries} showSolution={showSolution} />

  const compact = showSolution && entries.length === 1
  const head = (
    <tr>
      <th scope="col">{resolved.kind === 'match' ? 'Ziel' : 'Platz'}</th>
      {showSolution && !compact && <th scope="col">Lösung</th>}
      {entries.map(({ player }) => (
        <th key={player.id} scope="col">
          {player.name}
        </th>
      ))}
    </tr>
  )

  let rows: { key: string; label: ReactNode; solution: string; cells: { text: string; ok: boolean }[] }[]
  if (resolved.kind === 'match') {
    const isShape = resolved.question.pictures === 'country'
    rows = resolved.question.pairs.map((pair, i) => ({
      key: pair.target,
      // Umriss-Fragen: der Name wäre die Lösung, darum das Bild zeigen
      label: isShape ? (
        <CountryShape country={pair.target} label={`Umriss ${i + 1}`} size={44} />
      ) : resolved.question.pictures === 'photo' && photos[pair.target] ? (
        <img className="answer-photo" src={photos[pair.target].src} alt={`Foto ${i + 1}`} loading="lazy" />
      ) : (
        pair.target
      ),
      solution: pair.answer,
      cells: entries.map(({ detail }) => {
        const text = detail?.kind === 'match' ? (detail.assignment[pair.target] ?? '–') : '–'
        return { text, ok: text === pair.answer }
      }),
    }))
  } else {
    const sorted = solution(resolved.question)
    const marks = entries.map(({ detail }) => {
      if (detail?.kind !== 'order' || detail.order.length !== sorted.length) return []
      const items = detail.order.map(label => sorted.find(item => item.label === label))
      return items.every(item => item !== undefined) ? scoreOrder(items).results : []
    })
    rows = sorted.map((item, i) => ({
      key: item.label,
      label: String(i + 1),
      solution: item.label,
      cells: entries.map(({ detail }, player) => {
        const text = detail?.kind === 'order' ? (detail.order[i] ?? '–') : '–'
        return { text, ok: marks[player][i] ?? false }
      }),
    }))
  }

  return (
    <div className={compact ? 'answer-board is-compact' : entries.length > 1 ? 'answer-board is-stacked' : 'answer-board'}>
      <table aria-label="Antworten der Spieler">
        <thead>{head}</thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <th scope="row">{row.label}</th>
              {showSolution && !compact && <td className="answer-solution">{row.solution}</td>}
              {row.cells.map((cell, i) => {
                const name = entries[i].player.name
                const label = showSolution ? `${name}: ${cell.text}, ${cell.ok ? 'richtig' : 'falsch'}` : `${name}: ${cell.text}`
                return (
                  <td key={entries[i].player.id} aria-label={compact && !cell.ok ? label + ', Lösung: ' + row.solution : label} className={showSolution ? (cell.ok ? 'is-right' : 'is-wrong') : undefined}>
                    {!compact && <span className="answer-name" aria-hidden>{name}</span>}
                    <span aria-hidden>{cell.text}</span>
                    {showSolution && <Mark ok={cell.ok} />}
                    {compact && !cell.ok && <span className="answer-solution">{row.solution}</span>}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function PlaceBoard({ resolved, maps, entries, showSolution }: Props & { resolved: Extract<ResolvedQuestion, { kind: 'place' }> }) {
  const map = mapFor(maps, resolved.question)
  const geo = useMemo(() => mapGeometry(map), [map])
  const solution = geo.projection.toXY(resolved.question)
  const tips = entries.flatMap(({ player, detail }) =>
    detail?.kind === 'place'
      ? [{ player, point: geo.projection.toXY(detail), km: Math.round(distanceKm(detail, resolved.question)) }]
      : [],
  )

  // Ausschnitt mit allen Tipps (und der Lösung), damit nahe Tipps unterscheidbar sind.
  // Ohne Tipp die ganze Karte, sonst verrät der Ausschnitt die Lösung.
  const { width, height } = geo.projection
  const shown = [...tips.map((t) => t.point), ...(showSolution ? [solution] : [])]
  const view = fitView(shown.length ? shown : [{ x: 0, y: 0 }, { x: width, y: height }], width, height, 70, resolved.question.map === 'world' ? 4 : 3)
  const r = 10 * (view.w / width)

  return (
    <div className="answer-board">
      <svg className="map map-static" viewBox={`${view.x.toFixed(1)} ${view.y.toFixed(1)} ${view.w.toFixed(1)} ${view.h.toFixed(1)}`} role="img" aria-label={`${map.label} mit den Tipps aller Spieler`}>
        <path d={geo.land} className="map-land" />
        {geo.borders && <path d={geo.borders} className="map-border" />}
        {geo.lakes.map((lake) => (
          <path key={lake.name} d={lake.d} className="map-lake" />
        ))}
        {showSolution &&
          tips.map((t) => (
            <line key={`l-${t.player.id}`} x1={t.point.x} y1={t.point.y} x2={solution.x} y2={solution.y} className="map-distance" />
          ))}
        {tips.map((t) => (
          <circle key={t.player.id} cx={t.point.x} cy={t.point.y} r={r} className="map-pin" style={{ fill: colorOf(t.player) }} />
        ))}
        {showSolution && <circle cx={solution.x} cy={solution.y} r={r * 1.1} className="map-solution" />}
      </svg>
      <ul className="answer-legend">
        {tips.map((t) => (
          <li key={t.player.id}>
            <span className="legend-dot" style={{ background: colorOf(t.player) }} aria-hidden />
            <span>{t.player.name}</span>{' '}
            {showSolution && <span className="legend-km">{t.km} km</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}
