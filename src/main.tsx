import '@fontsource-variable/figtree'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { matchQuestions } from './content/match-questions'
import { orderQuestions } from './content/order-questions'
import { placeQuestions } from './content/place-questions'
import { swissLakes, switzerlandOutline } from './content/switzerland'
import { createRng } from './domain/random'
import { createLocalBestScores } from './storage/best-scores'
import './index.css'

// Composition Root: hier werden echte Daten, Zufall und Speicher gewählt
const content = {
  match: matchQuestions,
  map: placeQuestions,
  order: orderQuestions,
  outline: switzerlandOutline,
  lakes: swissLakes,
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App content={content} rng={createRng(Date.now())} store={createLocalBestScores()} />
  </StrictMode>,
)
