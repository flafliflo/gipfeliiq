import { useEffect } from 'react'
import { keepAwake } from '../effects/wake-lock'
import { rememberQuestion } from '../storage/history'

export function usePlayScreen(active: boolean, questionId?: string) {
  useEffect(() => active ? keepAwake() : undefined, [active])
  useEffect(() => {
    if (questionId) rememberQuestion(questionId)
  }, [questionId])
}
