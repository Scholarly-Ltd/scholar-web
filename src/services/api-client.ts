import createClient, { type Middleware } from 'openapi-fetch'
import type { paths } from '@/@types/api'
import { type AuthResponse, endSession, getAccessToken, hasSession, storeTokens } from './auth-tokens'
import { API_BASE_URL } from '@/constants/env'
import { getInstituteScope, INSTITUTE_SCOPE_HEADER } from './institute-scope'

/**
 * Typed API client: paths, parameters and responses all come from api-types.ts.
 */
export const api = createClient<paths>({ baseUrl: API_BASE_URL })

const REFRESH_PATH = '/api/v1/auth/refresh' satisfies keyof paths

/**
 * Endpoints that must never trigger a token refresh (they are how you get a token). Checked against
 * the generated paths, so a route the API renames or re-versions fails the build instead of the sign-in.
 */
const ANONYMOUS_PATHS: readonly (keyof paths)[] = ['/api/v1/auth/login', REFRESH_PATH, '/api/v1/auth/logout', '/api/v1/auth/set-password']

/**
 * Statuses that mean the API rejected the refresh cookie itself (missing, expired or revoked).
 * Anything else (5xx during a deploy, 429 from the rate limiter) is temporary, so the session is
 * kept for the next attempt.
 */
const REJECTED_STATUSES = [400, 401, 403]

const REFRESH_LOCK = 'scholar.refresh'

/**
 * Every tab sends the same refresh cookie, so a refresh must be exclusive across all of them, not
 * just within this one. Web Locks needs a secure context (HTTPS or localhost); without it, fall
 * back to this tab's single-flight only.
 */
function withRefreshLock<T>(callback: () => Promise<T>): Promise<T> {
  return 'locks' in navigator ? navigator.locks.request(REFRESH_LOCK, callback) : callback()
}

/**
 * The newest session another tab obtained, and when it arrived. A tab that was waiting for the
 * lock while that refresh ran can use it instead of spending another (the endpoint is rate-limited).
 */
const refreshChannel = 'BroadcastChannel' in window ? new BroadcastChannel(REFRESH_LOCK) : null
let sharedAuth: { auth: AuthResponse; receivedAt: number } | null = null

refreshChannel?.addEventListener('message', (event: MessageEvent<AuthResponse>) => {
  sharedAuth = { auth: event.data, receivedAt: Date.now() }
})

let refreshInFlight: Promise<AuthResponse | null> | null = null

/**
 * Trades the refresh cookie for a new access token (and a new cookie, which the browser stores).
 *
 * Only one refresh may run at a time, across all tabs: the API rotates the refresh token on each
 * use and treats a second use of an old one as theft, revoking the whole session. Two tabs
 * refreshing at once would both send the old cookie. Concurrent callers in this tab share one
 * request; other tabs wait for the lock, by which time the browser holds the rotated cookie.
 */
export function refreshSession(): Promise<AuthResponse | null> {
  const requestedAt = Date.now()

  refreshInFlight ??= withRefreshLock(() => requestNewTokens(requestedAt)).finally(() => {
    refreshInFlight = null
  })

  return refreshInFlight
}

async function requestNewTokens(requestedAt: number): Promise<AuthResponse | null> {
  // Checked inside the lock: another tab may have signed out while this one waited.
  if (!hasSession()) {
    endSession()
    return null
  }

  // Another tab refreshed while this one waited for the lock: use its session.
  if (sharedAuth && sharedAuth.receivedAt >= requestedAt && Date.parse(sharedAuth.auth.accessTokenExpiresAt) > Date.now()) {
    storeTokens(sharedAuth.auth)
    return sharedAuth.auth
  }

  try {
    // The refresh token travels as the HttpOnly cookie, so the request has no body.
    const response = await fetch(`${API_BASE_URL}${REFRESH_PATH}`, { method: 'POST', credentials: 'include' })

    if (REJECTED_STATUSES.includes(response.status)) {
      endSession()
      return null
    }

    if (!response.ok) {
      return null
    }

    const auth = (await response.json()) as AuthResponse
    storeTokens(auth)
    refreshChannel?.postMessage(auth)

    return auth
  } catch {
    // Network failure: keep the session so the next attempt can still succeed.
    return null
  }
}

/**
 * Copies of outgoing requests, so a request can be replayed once after a refresh.
 */
const pendingRequests = new Map<string, Request>()

const authMiddleware: Middleware = {
  onRequest({ request, id }) {
    const token = getAccessToken()

    if (token) {
      request.headers.set('Authorization', `Bearer ${token}`)
    }

    // A super admin working in one institute: the API scopes the request to it.
    const instituteId = getInstituteScope()

    if (instituteId !== null) {
      request.headers.set(INSTITUTE_SCOPE_HEADER, String(instituteId))
    }

    pendingRequests.set(id, request.clone())

    return request
  },

  async onResponse({ request, response, id }) {
    const original = pendingRequests.get(id)
    pendingRequests.delete(id)

    const isAnonymous = ANONYMOUS_PATHS.some((path) => new URL(request.url).pathname.endsWith(path))
    const shouldRefresh = response.status === 401 && !isAnonymous && original !== undefined

    if (!shouldRefresh) {
      return response
    }

    const auth = await refreshSession()

    if (!auth) {
      return response
    }

    original.headers.set('Authorization', `Bearer ${auth.accessToken}`)

    return fetch(original)
  },

  onError({ id }) {
    pendingRequests.delete(id)
  },
}

api.use(authMiddleware)
