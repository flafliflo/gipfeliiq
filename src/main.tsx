import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/figtree'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { catalog } from './content/catalog'
import { browserStorage } from './storage/browser-storage'
import { Root } from './Root'
import './index.css'

const room = new URLSearchParams(window.location.search).get('raum')?.toUpperCase()
const loadGame = async () => (await import('./game')).default

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root
      catalog={catalog}
      storage={browserStorage()}
      loadGame={loadGame}
      initialRoom={room && /^[A-Z]{4}$/.test(room) ? room : undefined}
    />
  </StrictMode>,
)
