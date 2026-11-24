/**
 * The institute a super admin is working in, picked in the top bar. Every API request carries it
 * (the X-Institute-Id header, see api-client.ts) and the API scopes everything to it, exactly as
 * for that institute's own admin. Null means all institutes.
 *
 * Kept in localStorage so a reload stays in the same institute; cleared on sign-out so the next
 * person to sign in on this browser starts with all institutes. The API ignores the header for
 * anyone but a super admin.
 */
const STORAGE_KEY = 'scholar.instituteScope'

export const INSTITUTE_SCOPE_HEADER = 'X-Institute-Id'

let instituteId: number | null = readStored()

const listeners = new Set<() => void>()

function readStored(): number | null {
  try {
    const id = Number(localStorage.getItem(STORAGE_KEY))

    return Number.isInteger(id) && id > 0 ? id : null
  } catch {
    // Storage blocked: start with all institutes.
    return null
  }
}

export function getInstituteScope(): number | null {
  return instituteId
}

export function setInstituteScope(id: number | null): void {
  if (id === instituteId) {
    return
  }

  instituteId = id

  try {
    if (id === null) {
      localStorage.removeItem(STORAGE_KEY)
    } else {
      localStorage.setItem(STORAGE_KEY, String(id))
    }
  } catch {
    // Storage blocked: the choice lasts until the tab closes.
  }

  listeners.forEach((listener) => listener())
}

export function clearInstituteScope(): void {
  setInstituteScope(null)
}

/**
 * For useSyncExternalStore.
 */
export function subscribeToInstituteScope(listener: () => void): () => void {
  listeners.add(listener)

  return () => listeners.delete(listener)
}
