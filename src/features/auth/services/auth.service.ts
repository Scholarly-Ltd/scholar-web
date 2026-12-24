import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'
import { type CurrentUser, toCurrentUser } from '../types/auth.types'

// `credentials: 'include'` so the browser stores the refresh token cookie the API sets on sign-in,
// and sends it back on sign-out so the API can revoke it.
export const authService = {
  login: (email: string, password: string) => unwrap(api.POST('/api/v1/auth/login', { body: { email, password }, credentials: 'include' })),

  /** The signed-in user. Needs the access token, unlike sign-in and refresh, which only return tokens. */
  me: async (): Promise<CurrentUser> => toCurrentUser(await unwrap(api.GET('/api/v1/auth/me'))),

  logout: () => unwrap(api.POST('/api/v1/auth/logout', { credentials: 'include' })),
}
