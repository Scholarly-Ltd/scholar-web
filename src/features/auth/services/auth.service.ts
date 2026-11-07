import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'

// `credentials: 'include'` so the browser stores the refresh token cookie the API sets on sign-in,
// and sends it back on sign-out so the API can revoke it.
export const authService = {
  login: (email: string, password: string) =>
    unwrap(api.POST('/api/v1/auth/login', { body: { email, password }, credentials: 'include' })),

  logout: () => unwrap(api.POST('/api/v1/auth/logout', { credentials: 'include' })),
}
