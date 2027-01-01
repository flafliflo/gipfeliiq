import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { estimates } from './content/estimates'
import { bluffs } from './content/bluffs'
import { whoPrompts } from './content/who'
import type { Category } from './content/types'
import { createHostRoom } from './storage/host-room'
import { createLocalProfile } from './storage/profile'
import { ProfilePage } from './ui/Profile'
import { createSoloStore } from './storage/solo'
import type { Rng } from './domain/random'
import { createRoomCode, type Player } from './domain/room'
import { loadIdentity, saveIdentity } from './multiplayer/identity'
import { RoomSession } from './multiplayer/session'
import type { RoomTransport } from './multiplayer/transport'
import type { BestScoreStore } from './storage/best-scores'
import type { PlayStats } from './storage/play-stats'
import { DEFAULT_PICKS, defaultSelection } from './domain/selection'
import { Effects } from './ui/Effects'
import { Home } from './ui/Home'
import { LoginScreen } from './ui/LoginScreen'
import type { GameMaps } from './content/maps'
import { RoomScreen } from './ui/RoomScreen'
import { SoloGame } from './ui/SoloGame'
import type { Choice } from './ui/useSoloRound'

export interface Content {
  categories: Category[]
  maps: GameMaps
}

interface Props {
  now?: () => number
  content: Content
  rng: Rng
  store: BestScoreStore
  stats: PlayStats
  transport: RoomTransport
  storage: Storage | undefined
  /** Raumcode aus dem Einladungslink (?raum=ABCD) */
  initialRoom?: string
}

export { ROUND_SIZE as SOLO_SIZE } from './domain/solo'

type Screen =
  | { name: 'home' }
  | { name: 'profile' }
  | { name: 'solo'; choice: Choice; id: number }
  | { name: 'room'; session: RoomSession }

/** Raumcode in der Adresszeile, damit der Link geteilt werden kann. */
function setRoomInUrl(code: string | null) {
  const url = new URL(window.location.href)
  if (code) url.searchParams.set('raum', code)
  else url.searchParams.delete('raum')
  window.history.replaceState(null, '', url)
}

const Tv = lazy(() => import('./ui/tv/Tv'))

export function App(props: Props) {
  return <Effects storage={props.storage}>
    {props.initialRoom && new URLSearchParams(location.search).get('tv') === '1'
      ? <Suspense><Tv code={props.initialRoom} content={props.content} transport={props.transport} /></Suspense>
      : <GameScreens {...props} />}
  </Effects>
}

function GameScreens({ content, rng, store, stats, transport, storage, initialRoom, now = Date.now }: Props) {
  const [profile] = useState(() => createLocalProfile(storage))
  const [solo] = useState(() => createSoloStore(storage, content.categories))
  const run = useRef(0)
  const [me, setMe] = useState<Player | null>(() => loadIdentity(storage))
  const [editing, setEditing] = useState(false)
  const [screen, setScreen] = useState<Screen>({ name: 'home' })
  // Einladungslink nur einmal verwenden (StrictMode ruft Effekte im Dev doppelt auf)
  const pendingRoom = useRef(initialRoom ?? null)
  const { categories, maps } = content

  // Neue Ansicht beginnt oben, auch wenn man weiter unten geklickt hat
  useEffect(() => { window.scrollTo(0, 0) }, [screen])

  function joinRoom(player: Player, code: string, role: 'host' | 'join') {
    const options = { transport, me: player, code }
    const session = role === 'host'
      ? RoomSession.host({
          ...options,
          store: createHostRoom(),
          // Oft gespielte Kategorien sind schon gewählt
          settings: {
            categoryIds: defaultSelection(categories, stats.favorites(DEFAULT_PICKS), rng),
            count: 10,
            seconds: 30,
            party: true,
            finale: true,
            speedBonus: true,
            jokers: true,
            teams: false,
          },
        })
      // Wer den Raum in diesem Tab selbst eröffnet hat, führt ihn weiter; alle anderen sind Gäste.
      : RoomSession.resume({ ...options, store: createHostRoom() })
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
      joinRoom(me, code, 'join')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me])

  function play(choice: Choice) {
    if (choice.mode === 'training') stats.record([choice.categoryId])
    setScreen({ name: 'solo', choice, id: ++run.current })
  }

  if (!me || editing) {
    return (
      <>
      {initialRoom && <a className="tv-entry" href={`?raum=${initialRoom}&tv=1`}>Als TV-Bildschirm öffnen</a>}
      <LoginScreen
        initial={me}
        onCancel={me ? () => setEditing(false) : undefined}
        onLogin={(input) => {
          setMe(saveIdentity(storage, input, rng))
          setEditing(false)
        }}
      />
      </>
    )
  }

  if (screen.name === 'room') {
    return (
      <RoomScreen
        sources={{ categories, estimates, bluffs, whoPrompts }}
        profile={profile}
        solo={solo}
        key={screen.session.code}
        session={screen.session}
        categories={categories}
        maps={maps}
        rng={rng}
        favorites={stats.favorites(DEFAULT_PICKS)}
        onStart={(ids) => stats.record(ids)}
        onLeave={leaveRoom}
      />
    )
  }

  if (screen.name === 'profile') {
    return <ProfilePage profile={profile.get()} onBack={() => setScreen({ name: 'home' })} />
  }

  if (screen.name === 'solo') {
    return (
      <SoloGame
        key={screen.id}
        choice={screen.choice}
        content={content}
        solo={solo}
        profile={profile}
        rng={rng}
        store={store}
        now={now}
        onPractice={(questions) => play({ mode: 'practice', questions })}
        onAgain={() => play(screen.choice)}
        onCancel={() => setScreen({ name: 'home' })}
      />
    )
  }

  return (
    <Home
      me={me}
      categories={categories}
      online={transport.online}
      best={(id) => store.get(id)}
      favorites={stats.favorites(DEFAULT_PICKS)}
      onEditName={() => setEditing(true)}
      onCreateRoom={() => joinRoom(me, createRoomCode(rng), 'host')}
      onJoinRoom={(code) => joinRoom(me, code, 'join')}
      onTrain={(categoryId) => play({ mode: 'training', categoryId })}
      journey={{ profile: profile.get(), onOpen: () => setScreen({ name: 'profile' }) }}
      modes={{ solo, now, play: (mode) => play({ mode }) }}
    />
  )
}
