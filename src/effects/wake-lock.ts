export function keepAwake() {
  let active = true
  let pending = false
  let lock: WakeLockSentinel | undefined
  async function request() {
    if (document.hidden || pending || (lock && !lock.released)) return
    pending = true
    try {
      lock = await navigator.wakeLock?.request('screen')
      if (!active) await lock?.release()
    } catch {
      // Der Browser darf die Sperre verweigern.
    } finally {
      pending = false
    }
  }
  void request()
  document.addEventListener('visibilitychange', request)
  return () => {
    active = false
    document.removeEventListener('visibilitychange', request)
    if (lock && !lock.released) void Promise.resolve(lock.release()).catch(() => {})
  }
}
