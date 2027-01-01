import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import type { Content } from '../App'
import { pickQuestions, resolveQuestion } from '../domain/pick'
import { createRng, seedFrom, type Rng } from '../domain/random'
import type { Gains } from '../domain/profile'
import type { ProfileStore } from '../storage/profile'
import type { QuestionRef } from '../domain/room'
import { isSolved, streak, BLITZ_MS, ROUND_SIZE, pickQuestionDeck, sumPoints, swissDay, SOLO_TITLES, pickDailyTour, type Mode } from '../domain/solo'
import type { BestScoreStore } from '../storage/best-scores'
import type { SoloStore } from '../storage/solo'
import { useSound } from './useSound'
import { seenQuestions } from '../storage/history'
import { usePlayScreen } from './usePlayScreen'

export type Choice = { mode: Mode; questions?: QuestionRef[] } | { mode: 'training'; categoryId: string }

export interface SoloProps {
  profile: ProfileStore
  choice: Choice
  content: Content
  rng: Rng
  solo: SoloStore
  store: BestScoreStore
  now: () => number
  onPractice: (questions: QuestionRef[]) => void
  onAgain: () => void
  onCancel: () => void
}

export function useSoloRound({ choice, content, rng, solo, store, now, profile, onCancel }: SoloProps) {
  const play = useSound()
  const { categories, maps } = content
  const { mode } = choice
  const endless = mode === 'blitz' || mode === 'survival'
  const [day] = useState(() => mode === 'daily' ? swissDay(now()) : undefined)
  const [scores, setScores] = useState(() => day ? solo.days()[day] ?? [] : [])
  const [index, setIndex] = useState(scores.length)
  const [questions, setQuestions] = useState(() => {
    if (choice.mode === 'training') return pickQuestions(categories, [choice.categoryId], ROUND_SIZE, rng, undefined, seenQuestions())
    if (day) return pickDailyTour(categories, day)
    if (choice.mode === 'practice') return choice.questions ?? solo.errors().slice(0, ROUND_SIZE)
    return pickQuestionDeck(categories, rng)
  })
  const [finished, setFinished] = useState(index >= questions.length)
  const [record, setRecord] = useState(false)
  const [deadline, setDeadline] = useState(() => now() + BLITZ_MS)
  const [paused, setPaused] = useState<number | null>(null)
  // Bei einer fortgesetzten Tour zählen nur die seit dem Öffnen gewonnenen Meter.
  const [gains, setGains] = useState<Gains>({ metres: 0, badges: [], stations: [] })
  const checked = useRef(false)
  const questionRng = useMemo(() => day ? createRng(seedFrom(`tagestour:${day}:${index}`)) : rng, [day, index, rng])
  const title = choice.mode === 'training'
    ? categories.find((c) => c.id === choice.categoryId)!.name : SOLO_TITLES[choice.mode]
  const ref = questions[index]
  const current = finished ? null : resolveQuestion(categories, ref)
  usePlayScreen(!finished, current?.question.id)
  const total = sumPoints(scores)
  const displayed = mode === 'training' ? sumPoints(scores.slice(0, index)) : total
  const solved = scores.filter((n) => n >= 50).length
  const lives = 3 - (scores.length - solved)

  function finish(value: number) {
    if (choice.mode === 'training') setRecord(store.record(choice.categoryId, value))
    if (mode === 'blitz') setRecord(store.record(mode, value))
    setFinished(true)
  }

  function check(points: number) {
    if (checked.current) return
    checked.current = true
    const timestamp = now()
    const left = deadline - timestamp
    const expired = mode === 'blitz' && left <= 0
    const score = expired ? 0 : points
    if (!solo.answer(ref, score, day, index)) {
      onCancel()
      return
    }
    const updated = [...scores, score]
    const roundPoints = total + score
    // Die letzte nicht perfekte Antwort unterbricht den Lauf.
    const lastMiss = updated.findLastIndex((value) => value !== 100)
    if (mode === 'survival' && score >= 50 && store.record(mode, solved + 1)) setRecord(true)
    const lastLife = mode === 'survival' && lives === 1 && score < 50
    // Schon beim Prüfen speichern, auch wenn die Rückmeldung später abgebrochen wird.
    const earned = profile.record({
      day: swissDay(timestamp),
      points: score,
      finished: expired || lastLife || (!endless && updated.length === questions.length),
      roundSize: updated.length,
      roundPoints,
      perfectRun: updated.length - 1 - lastMiss,
      dailyStreak: day && updated.length === ROUND_SIZE ? streak(solo.days(), day) : undefined,
      survivalSolved: mode === 'survival' ? solved + Number(score >= 50) : undefined,
      blitzPoints: mode === 'blitz' ? roundPoints : undefined,
      categoryId: choice.mode === 'training' ? choice.categoryId : undefined,
      cleared: mode === 'practice' && isSolved(ref, score),
    })
    setGains({
      metres: gains.metres + earned.metres,
      badges: [...gains.badges, ...earned.badges],
      stations: [...gains.stations, ...earned.stations],
    })
    if (!expired) play({ points: score, lifeLost: mode === 'survival' && score < 50 })
    setScores(updated)
    if (expired) finish(total)
    else if (mode === 'blitz') setPaused(left)
  }

  const expire = useEffectEvent(() => check(0))
  useEffect(() => {
    if (mode !== 'blitz' || finished || paused !== null) return
    let id: ReturnType<typeof setTimeout>
    function schedule() {
      const remaining = deadline - now()
      if (remaining <= 0) expire()
      else id = setTimeout(schedule, remaining)
    }
    schedule()
    return () => clearTimeout(id)
  }, [mode, finished, paused, deadline, now])

  function next() {
    if (!endless && index + 1 >= questions.length) return finish(total)
    if (mode === 'survival' && !lives) return finish(solved)
    if (endless && index + 1 === questions.length) setQuestions([...questions, ...pickQuestionDeck(categories, rng)])
    if (paused !== null) {
      setDeadline(now() + paused)
      setPaused(null)
    }
    checked.current = false
    setIndex(index + 1)
  }

  return {
    mode, endless, title, day, scores, index, questions, finished, record, deadline, paused,
    questionRng, maps, total, displayed, solved, lives, gains, check, next,
    current,
  }
}
