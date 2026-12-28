import { createClient } from '@supabase/supabase-js'
import { App } from './App'
import { categories } from './content/categories'
import { createGameMaps } from './content/maps'
import { createRng } from './domain/random'
import { createBroadcastTransport } from './multiplayer/broadcast-transport'
import { createSupabaseTransport } from './multiplayer/supabase-transport'
import { browserStorage } from './storage/browser-storage'
import { createLocalBestScores } from './storage/best-scores'
import { createLocalPlayStats } from './storage/play-stats'

// Composition Root: hier werden echte Daten, Zufall, Speicher und Multiplayer-Dienst gewählt.
// Ohne Supabase-Variablen läuft Multiplayer nur zwischen Tabs im selben Browser.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
const transport = url && key ? createSupabaseTransport(createClient(url, key)) : createBroadcastTransport()

const content = { categories, maps: createGameMaps() }
const rng = createRng(Date.now())
const storage = browserStorage()
const store = createLocalBestScores(storage)
const stats = createLocalPlayStats(storage)

export default function Game({ initialRoom }: { initialRoom?: string }) {
  return (
    <App
      content={content}
      rng={rng}
      store={store}
      stats={stats}
      transport={transport}
      storage={storage}
      initialRoom={initialRoom}
    />
  )
}
