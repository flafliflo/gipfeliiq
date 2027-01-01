import type { ResolvedQuestion } from '../domain/pick'
import type { Rng } from '../domain/random'
import type { AnswerDetail } from '../domain/room'
import { mapFor, type GameMaps } from '../content/maps'
import { MapView } from './MapView'
import { MatchView } from './MatchView'
import { OrderView } from './OrderView'

interface Props {
  resolved: ResolvedQuestion
  rng: Rng
  maps: GameMaps
  onDone: (points: number) => void
  deadline?: number | null
  live?: boolean
  onChecked?: (points: number, detail: AnswerDetail) => void
  onDraft?: (detail: AnswerDetail) => void
}

/** Zeigt eine Frage im passenden Modus. */
export function QuestionView({ resolved, rng, maps, onDone, live, deadline, onChecked, onDraft }: Props) {
  const common = { categoryName: resolved.category.name, onDone, live, deadline, onChecked, onDraft }
  switch (resolved.kind) {
    case 'match':
      return <MatchView question={resolved.question} rng={rng} {...common} />
    case 'order':
      return <OrderView question={resolved.question} rng={rng} {...common} />
    case 'place':
      return <MapView question={resolved.question} map={mapFor(maps, resolved.question)} {...common} />
  }
}
