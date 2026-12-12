import { useEffect, useRef, useState } from 'react'
import type { Category } from './content/types'
import { pickQuestions, resolveQuestion, type ResolvedQuestion } from './domain/pick'
import type { Rng } from './domain/random'
import { createRoomCode, type Player } from './domain/room'
import { loadIdentity, saveIdentity } from './multiplayer/identity'
import { RoomSession } from './multiplayer/session'
import type { RoomTransport } from './multiplayer/transport'
import type { BestScoreStore } from './storage/best-scores'
import { Home } from './ui/Home'
import { LoginScreen } from './ui/LoginScreen'
import type { Lake } from './ui/MapView'
import { Result } from './ui/Result'
import { RoomScreen } from './ui/RoomScreen'
import { SoloGame } from './ui/SoloGame'

export interface Content {
  categories: Category[]
  outline: [number, number][]
  lakes: Lake[]
}

interface Props {
  content: Content
  rng: Rng
  store: BestScoreStore
  transport: RoomTransport
  storage: Storage | undefined
  /** Raumcode aus dem Einladungslink (?raum=ABCD) */
  initialRoom?: string
}

export const SOLO_SIZE = 10
const POINTS_PER_QUESTION = 100

type Screen =
  | { name: 'home' }
  | { name: 'solo'; categoryId: string; questions: ResolvedQuestion[]; id: number }
  | { name: 'result'; categoryId: string; total: number; max: number; isNewBest: boolean }
  | { name: 'room'; session: RoomSession }

/** Raumcode in der Adresszeile, damit der Link geteilt werden kann. */
function setRoomInUrl(code: string | null) {
  const url = new URL(window.location.href)
  if (code) url.searchParams.set('raum', code)
  else url.searchParams.delete('raum')
  window.history.replaceState(null, '', url)
}

export function App({ content, rng, store, transport, storage, initialRoom }: Props) {
  const [me, setMe] = useState<Player | null>(() => loadIdentity(storage))
  const [editing, setEditing] = useState(false)
  const [screen, setScreen] = useState<Screen>({ name: 'home' })
  // Einladungslink nur einmal verwenden (StrictMode ruft Effekte im Dev doppelt auf)
  const pendingRoom = useRef(initialRoom ?? null)
  const { categories, outline, lakes } = content

  function joinRoom(player: Player, code: string, asHost: boolean) {
    const session = asHost
      ? RoomSession.host({ transport, me: player, code, settings: { categoryIds: [], count: 10, seconds: 30 } })
      : RoomSession.guest({ transport, me: player, code })
    setRoomInUrl(code)
    setScreen({ name: 'room', session })
  }

  function leaveRoom() {
    if (screen.name === 'room') screen.session.leave()
    setRoomInUrl(null)
    setScreen({ name: 'home' })
  }

  // Einladungslink: nach dem Anmelden direkt beitreten
  useEffect(() => {
    const code = pendingRoom.current
    if (me && code) {
      pendingRoom.current = null
      joinRoom(me, code, false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me])

  function train(categoryId: string) {
    const refs = pickQuestions(categories, [categoryId], SOLO_SIZE, rng)
    const questions = refs.map((r) => resolveQuestion(categories, r)).filter((q): q is ResolvedQuestion => q !== null)
    setScreen({ name: 'solo', categoryId, questions, id: Date.now() })
  }

  if (!me || editing) {
    return (
      <LoginScreen
        initial={me}
        onCancel={me ? () => setEditing(false) : undefined}
        onLogin={(input) => {
          setMe(saveIdentity(storage, input, rng))
          setEditing(false)
        }}
      />
    )
  }

  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? ''

  if (screen.name === 'room') {
    return (
      <RoomScreen
        key={screen.session.code}
        session={screen.session}
        categories={categories}
        outline={outline}
        lakes={lakes}
        rng={rng}
        onLeave={leaveRoom}
      />
    )
  }

  if (screen.name === 'solo') {
    return (
      <SoloGame
        key={screen.id}
        title={categoryName(screen.categoryId)}
        questions={screen.questions}
        rng={rng}
        outline={outline}
        lakes={lakes}
        onCancel={() => setScreen({ name: 'home' })}
        onFinish={(total) => {
          const isNewBest = store.record(screen.categoryId, total)
          setScreen({
            name: 'result',
            categoryId: screen.categoryId,
            total,
            max: screen.questions.length * POINTS_PER_QUESTION,
            isNewBest,
          })
        }}
      />
    )
  }

  if (screen.name === 'result') {
    return (
      <Result
        title={categoryName(screen.categoryId)}
        total={screen.total}
        max={screen.max}
        isNewBest={screen.isNewBest}
        best={store.get(screen.categoryId)}
        onAgain={() => train(screen.categoryId)}
        onHome={() => setScreen({ name: 'home' })}
      />
    )
  }

  return (
    <Home
      me={me}
      categories={categories}
      online={transport.online}
      best={(id) => store.get(id)}
      onEditName={() => setEditing(true)}
      onCreateRoom={() => joinRoom(me, createRoomCode(rng), true)}
      onJoinRoom={(code) => joinRoom(me, code, false)}
      onTrain={train}
    />
  )
}
