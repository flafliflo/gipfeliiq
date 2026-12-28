interface ShareApi {
  share?: (data: ShareData) => Promise<void>
  clipboard?: Pick<Clipboard, 'writeText'>
}

export async function share(text: string, api: ShareApi) {
  try {
    if (api.share) {
      await api.share({ text })
      return ''
    }
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') return ''
  }
  try {
    await api.clipboard!.writeText(text)
    return 'Kopiert'
  } catch {
    return 'Teilen ist nicht möglich.'
  }
}
