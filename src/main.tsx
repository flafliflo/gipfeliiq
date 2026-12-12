import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/figtree'
import { createClient } from '@supabase/supabase-js'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { categories } from './content/categories'
import { swissLakes, switzerlandOutline } from './content/switzerland'
import { createRng } from './domain/random'
import { createBroadcastTransport } from './multiplayer/broadcast-transport'
import { createSupabaseTransport } from './multiplayer/supabase-transport'
import { createLocalBestScores } from './storage/best-scores'
import './index.css'

// Composition Root: hier werden echte Daten, Zufall, Speicher und Multiplayer-Dienst gewählt.
// Ohne Supabase-Variablen läuft Multiplayer nur zwischen Tabs im selben Browser.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
const transport = url && key ? createSupabaseTransport(createClient(url, key)) : createBroadcastTransport()

const room = new URLSearchParams(window.location.search).get('raum')?.toUpperCase()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App
      content={{ categories, outline: switzerlandOutline, lakes: swissLakes }}
      rng={createRng(Date.now())}
      store={createLocalBestScores()}
      transport={transport}
      storage={globalThis.localStorage}
      initialRoom={room && /^[A-Z]{4}$/.test(room) ? room : undefined}
    />
  </StrictMode>,
)
