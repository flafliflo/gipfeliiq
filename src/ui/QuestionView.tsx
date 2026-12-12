import type { ResolvedQuestion } from '../domain/pick'
import type { Rng } from '../domain/random'
import { mapFor, type GameMaps } from '../content/maps'
import { MapView } from './MapView'
import { MatchView } from './MatchView'
import { OrderView } from './OrderView'

interface Props {
  resolved: ResolvedQuestion
  rng: Rng
  maps: GameMaps
  onDone: (points: number) => void
  live?: boolean
  onChecked?: (points: number) => void
}

/** Zeigt eine Frage im passenden Modus. */
export function QuestionView({ resolved, rng, maps, onDone, live, onChecked }: Props) {
  const common = { categoryName: resolved.category.name, onDone, live, onChecked }
  switch (resolved.kind) {
    case 'match':
      return <MatchView question={resolved.question} rng={rng} {...common} />
    case 'order':
      return <OrderView question={resolved.question} rng={rng} {...common} />
    case 'place':
      return <MapView question={resolved.question} map={mapFor(maps, resolved.question)} {...common} />
  }
}
