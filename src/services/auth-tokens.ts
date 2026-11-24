import type { components } from '@/@types/api'
import { clearInstituteScope } from './institute-scope'

export type AuthResponse = components['schemas']['AuthResponse']

/**
 * The access token lives only in memory, so it disappears with the tab. The refresh token is an
 * HttpOnly cookie the API sets on the auth endpoints: no script, this app's included, can read it.
 *
 * Since the cookie can't be seen, this flag records that the browser has a session, so a visitor
 * who never signed in goes straight to the sign-in page instead of waiting on a refresh that can't
 * succeed. It holds no secret, only "1".
 */
const SESSION_KEY = 'scholar.hasSession'

// Earlier builds kept the refresh token itself in localStorage; don't leave it behind.
try {
  localStorage.removeItem('scholar.refreshToken')
} catch {
  // Storage blocked: nothing was stored either.
}

let accessToken: string | null = null

const sessionEndedListeners = new Set<() => void>()

export function getAccessToken(): string | null {
  return accessToken
}

/**
 * Whether this browser may have a refresh token cookie worth trying.
 */
export function hasSession(): boolean {
  try {
    return localStorage.getItem(SESSION_KEY) !== null
  } catch {
    // Storage blocked: the flag can't be kept, so try the cookie anyway.
    return true
  }
}

export function storeTokens(auth: AuthResponse): void {
  accessToken = auth.accessToken
  writeSessionFlag(true)
}

export function clearTokens(): void {
  accessToken = null
  writeSessionFlag(false)
  // The next person to sign in here shouldn't inherit a super admin's chosen institute.
  clearInstituteScope()
}

function writeSessionFlag(signedIn: boolean): void {
  try {
    if (signedIn) {
      localStorage.setItem(SESSION_KEY, '1')
    } else {
      localStorage.removeItem(SESSION_KEY)
    }
  } catch {
    // Storage blocked (private mode): the session still works until the tab closes.
  }
}

/**
 * Called when the session ends without the user signing out here: the API rejected the refresh
 * cookie, or another tab signed out. The UI returns to the sign-in page.
 */
export function onSessionEnded(listener: () => void): () => void {
  sessionEndedListeners.add(listener)

  return () => sessionEndedListeners.delete(listener)
}

export function endSession(): void {
  clearTokens()
  sessionEndedListeners.forEach((listener) => listener())
}

// Every tab shares the one cookie, so signing out in one tab (which removes the flag) ends them all.
window.addEventListener('storage', (event) => {
  const flagRemoved = event.key === SESSION_KEY || event.key === null

  if (flagRemoved && accessToken !== null && !hasSession()) {
    endSession()
  }
})
