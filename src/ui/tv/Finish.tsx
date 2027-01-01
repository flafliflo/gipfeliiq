import type { ReactNode } from 'react'
import type { RoomState } from '../../domain/room'
import { FinishEffects } from '../Effects'
import { Podium } from '../Podium'
import './finish.css'

export function Finish({ state, teams, ranks }: { state: RoomState, teams?: ReactNode, ranks: ReactNode }) {
  return <>
    <Podium key={state.roundId} tv state={state} teams={teams} effects={<FinishEffects round={state.roundId} won />}>
      {ranks}
    </Podium>
    <p>Der Host startet die nächste Runde.</p>
  </>
}
