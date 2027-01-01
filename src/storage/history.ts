const KEY = 'gipfeliiq.seen'

export function seenQuestions(): string[] {
  try {
    const ids = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    if (Array.isArray(ids)) return ids.filter(id => typeof id === 'string').slice(-1200)
  } catch {
    // Speicher gesperrt oder beschädigt.
  }
  return []
}

export function rememberQuestion(id: string) {
  try {
    const ids = seenQuestions().filter(old => old !== id)
    localStorage.setItem(KEY, JSON.stringify([...ids.slice(-1199), id]))
  } catch {
    // Auch ohne freien Speicher weiterspielen.
  }
}
