import { BADGE_IDS, advanceProfile, emptyProfile, type Profile, type ProfileEvent, type Gains } from '../domain/profile'

export interface ProfileStore {
  get(): Profile
  record(event: ProfileEvent): Gains
}

const KEY = 'gipfeliiq.profile'
type StoragePort = Pick<Storage, 'getItem' | 'setItem'>

function parseProfile(raw: string | null): Profile {
  const data = JSON.parse(raw ?? 'null')
  const profile = emptyProfile()
  if (!data || typeof data !== 'object') return profile
  if (Number.isSafeInteger(data.points) && data.points >= 0) profile.points = data.points
  if (Number.isSafeInteger(data.cleared) && data.cleared >= 0) profile.cleared = data.cleared
  if (Array.isArray(data.categories)) {
    profile.categories = [...new Set<string>(data.categories.filter((id: unknown) => typeof id === 'string' && id.trim()))]
  }
  for (const id of BADGE_IDS) {
    const day = data.badges?.[id]
    if (typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) &&
        Number.isFinite(Date.parse(day)) && new Date(day).toISOString().startsWith(day)) {
      profile.badges[id] = day
    }
  }
  return profile
}

export function createLocalProfile(storage?: StoragePort): ProfileStore {
  let profile = emptyProfile()

  function get() {
    try {
      if (storage) profile = parseProfile(storage.getItem(KEY))
    } catch {
      // Bei Lesefehlern bleibt der letzte gültige Stand erhalten.
    }
    return profile
  }

  return {
    get,
    record(event) {
      const { profile: next, ...gains } = advanceProfile(get(), event)
      profile = next
      try {
        storage?.setItem(KEY, JSON.stringify(profile))
      } catch {
        // Den neuen Stand bei vollem Speicher nicht mit alten Daten überschreiben.
        storage = undefined
      }
      return gains
    },
  }
}

export function createMemoryProfile(): ProfileStore {
  return createLocalProfile()
}
