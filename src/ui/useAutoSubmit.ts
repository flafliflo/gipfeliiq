import { useEffect, useEffectEvent } from 'react'

export function useAutoSubmit(deadline: number | null | undefined, ready: boolean, submit: () => void) {
  const send = useEffectEvent(submit)
  useEffect(() => {
    if (!ready || deadline == null) return
    const timer = setTimeout(() => send(), Math.max(0, deadline - Date.now() - 250))
    return () => clearTimeout(timer)
  }, [deadline, ready])
}
