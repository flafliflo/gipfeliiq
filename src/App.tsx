import { useState } from 'react'
import type { MatchQuestion, OrderQuestion, PlaceQuestion } from './content/types'
import { sample, type Rng } from './domain/random'
import type { BestScoreStore, ModeId } from './storage/best-scores'
import { Game, type RoundQuestions } from './ui/Game'
import { Home } from './ui/Home'
import type { Lake } from './ui/MapView'
import { modes } from './ui/modes'
import { Result } from './ui/Result'

export interface Content {
  match: MatchQuestion[]
  map: PlaceQuestion[]
  order: OrderQuestion[]
  outline: [number, number][]
  lakes: Lake[]
}

interface Props {
  content: Content
  rng: Rng
  store: BestScoreStore
}

export const ROUND_SIZE = 5
const POINTS_PER_QUESTION = 100

type Screen =
  | { name: 'home' }
  | { name: 'game'; round: RoundQuestions; id: number }
  | { name: 'result'; mode: ModeId; total: number; max: number; isNewBest: boolean }

/** Einfache Navigation über einen Zustand statt Router: drei Bildschirme reichen. */
export function App({ content, rng, store }: Props) {
  const [screen, setScreen] = useState<Screen>({ name: 'home' })
  const [gameId, setGameId] = useState(0)

  function start(mode: ModeId) {
    let round: RoundQuestions
    if (mode === 'match') round = { mode, questions: sample(content.match, ROUND_SIZE, rng) }
    else if (mode === 'map') round = { mode, questions: sample(content.map, ROUND_SIZE, rng) }
    else round = { mode, questions: sample(content.order, ROUND_SIZE, rng) }
    setGameId(gameId + 1)
    setScreen({ name: 'game', round, id: gameId + 1 })
  }

  if (screen.name === 'game') {
    const info = modes.find((m) => m.id === screen.round.mode)!
    return (
      <Game
        key={screen.id}
        info={info}
        round={screen.round}
        rng={rng}
        outline={content.outline}
        lakes={content.lakes}
        onCancel={() => setScreen({ name: 'home' })}
        onFinish={(total) => {
          const mode = screen.round.mode
          const isNewBest = store.record(mode, total)
          setScreen({ name: 'result', mode, total, max: screen.round.questions.length * POINTS_PER_QUESTION, isNewBest })
        }}
      />
    )
  }

  if (screen.name === 'result') {
    const info = modes.find((m) => m.id === screen.mode)!
    return (
      <Result
        mode={info}
        total={screen.total}
        max={screen.max}
        isNewBest={screen.isNewBest}
        best={store.get(screen.mode)}
        onAgain={() => start(screen.mode)}
        onHome={() => setScreen({ name: 'home' })}
      />
    )
  }

  return <Home best={(mode) => store.get(mode)} onStart={start} />
}
