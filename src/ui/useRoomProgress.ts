import { useEffect, useRef, useState } from 'react'
import { BADGE_IDS, STATIONS, type Gains } from '../domain/profile'
import { isParty } from '../domain/party'
import { basePoints, nextPerfectRun, type RoomState } from '../domain/room'
import { swissDay } from '../domain/solo'
import type { ProfileStore } from '../storage/profile'
import type { SoloStore } from '../storage/solo'

const KEY = 'gipfeliiq.room-progress'

interface Progress {
  round: string
  index: number
  finished: boolean
  gains: Gains
}

function load(round: string): Progress {
  try {
    const saved: Progress = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
    if (round && saved?.round === round && Number.isInteger(saved.index)
      && typeof saved.finished === 'boolean' && Number.isFinite(saved.gains.metres)
      && Array.isArray(saved.gains.badges) && saved.gains.badges.every(id => BADGE_IDS.includes(id))
      && Array.isArray(saved.gains.stations)
      && saved.gains.stations.every(s => STATIONS.some(station => station.name === s.name))) return saved
  } catch {
    // Ohne Tab-Speicher bleibt der Fortschritt bis zum Neuladen sichtbar.
  }
  return { round, index: -1, finished: false, gains: { metres: 0, stations: [], badges: [] } }
}

function save(progress: Progress, earned: Gains) {
  const { gains } = progress
  const next = {
    ...progress,
    gains: {
      metres: gains.metres + earned.metres,
      stations: [...gains.stations, ...earned.stations],
      badges: [...gains.badges, ...earned.badges],
    },
  }
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Das Profil ist bereits aktualisiert.
  }
  return next
}

export function useRoomProgress(state: RoomState | null, playerId: string, profile?: ProfileStore, solo?: SoloStore) {
  const round = state?.roundId ? JSON.stringify([state.code, state.roundHostId ?? state.hostId, state.roundId, playerId]) : ''
  const [progress, setProgress] = useState(() => load(round))
  if (progress.round !== round) setProgress(load(round))
  // Auch zwei Aufrufe vor dem nächsten Rendern dürfen nur einmal zählen.
  const checked = useRef('')
  const finished = useRef('')
  const mine = state?.players.find(p => p.id === playerId)

  function check(points: number) {
    if (!profile || !state || state.phase !== 'question' || mine?.lastPoints !== null
      || (state.settings.mode === 'turns' && state.turnPlayerId !== playerId)
      || !Number.isFinite(points) || progress.index >= state.index) return
    const ref = state.questions[state.index]
    const key = round + ':' + state.index
    if (!ref || isParty(ref) || checked.current === key) return
    checked.current = key
    const base = basePoints(points)
    const perfectRun = nextPerfectRun(mine, base)
    solo?.answer(ref, base)
    const earned = profile.record({ day: swissDay(Date.now()), points: base, perfectRun })
    setProgress(save({ ...progress, index: state.index }, earned))
  }

  useEffect(() => {
    if (!profile || state?.phase !== 'reveal' || !mine?.lastPoints || !isParty(state.questions[state.index])
      || progress.round !== round || progress.index >= state.index) return
    const key = round + ':' + state.index
    if (checked.current === key) return
    checked.current = key
    const earned = profile.record({ day: swissDay(Date.now()), points: mine.lastPoints })
    setProgress(save({ ...progress, index: state.index }, earned))
  }, [profile, state, mine, progress, round])

  useEffect(() => {
    if (!profile || state?.phase !== 'finished' || !mine?.answered || progress.round !== round
      || progress.finished || finished.current === round) return
    finished.current = round
    const roomParticipants = state.players.filter(p => p.answered ?? (p.score > 0)).length
    const earned = profile.record({ day: swissDay(Date.now()), points: 0, finished: true, roomParticipants })
    setProgress(save({ ...progress, finished: true }, earned))
  }, [profile, state, mine, progress, round])

  return { check, gains: progress.gains, round, ready: !profile || !mine?.answered || progress.finished }
}
