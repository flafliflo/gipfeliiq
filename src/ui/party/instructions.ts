import type { RoomState } from '../../domain/room'

export function instructions(state: RoomState) {
  if (state.phase === 'stake') return ['Finale','Wie viel setzt du auf die letzte Frage?']
  switch (state.questions[state.index].kind) {
    case 'estimate': return ['Schätzen','Die nächste Zahl gewinnt.']
    case 'who': return ['Wer von uns?','Wer so wählt wie die meisten, punktet.']
    default: return ['Bluff',state.phase === 'vote' ? 'Welche Antwort stimmt?' : 'Erfinde eine Antwort, die echt klingt.']
  }
}

