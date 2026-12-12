import type { ResolvedQuestion } from '../domain/pick'
import type { Rng } from '../domain/random'
import { MapView, type Lake } from './MapView'
import { MatchView } from './MatchView'
import { OrderView } from './OrderView'

interface Props {
  resolved: ResolvedQuestion
  rng: Rng
  outline: [number, number][]
  lakes: Lake[]
  onDone: (points: number) => void
  live?: boolean
  onChecked?: (points: number) => void
}

/** Zeigt eine Frage im passenden Modus. */
export function QuestionView({ resolved, rng, outline, lakes, onDone, live, onChecked }: Props) {
  const common = { categoryName: resolved.category.name, onDone, live, onChecked }
  switch (resolved.kind) {
    case 'match':
      return <MatchView question={resolved.question} rng={rng} {...common} />
    case 'order':
      return <OrderView question={resolved.question} rng={rng} {...common} />
    case 'place':
      return <MapView question={resolved.question} outline={outline} lakes={lakes} {...common} />
  }
}
