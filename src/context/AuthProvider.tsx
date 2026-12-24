import { useQueryClient } from '@tanstack/react-query'
import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react'
import { authService, type CurrentUser } from '@/features/auth'
import { refreshSession } from '@/services/api-client'
import { clearTokens, hasSession, onSessionEnded, storeTokens } from '@/services/auth-tokens'
import { setReportedUser } from '@/services/error-reporting'
import { AuthContext, type AuthContextValue, type AuthStatus } from './AuthContext'

/**
 * Holds the signed-in user. On startup it trades the refresh token cookie for a new session,
 * so a page reload keeps the user signed in. Sign-in and refresh return only tokens; the user's
 * details are then loaded with the access token.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<AuthStatus>(() => (hasSession() ? 'loading' : 'signedOut'))
  const [user, setUser] = useState<CurrentUser | null>(null)

  const signOutLocally = useCallback(() => {
    clearTokens()
    setUser(null)
    setStatus('signedOut')
    queryClient.clear()
  }, [queryClient])

  useEffect(() => {
    if (status !== 'loading') {
      return
    }

    // refreshSession is single-flight, so React's double-run of effects in development
    // can't spend the same refresh cookie twice.
    let cancelled = false

    const restoreSession = async () => {
      const auth = await refreshSession()

      if (cancelled) {
        return
      }

      // Like a failed refresh, a failed load keeps the session flag, so the next reload tries again.
      const restored = auth ? await authService.me().catch(() => null) : null

      if (cancelled) {
        return
      }

      setUser(restored)
      setStatus(restored ? 'signedIn' : 'signedOut')
    }

    void restoreSession()

    return () => {
      cancelled = true
    }
  }, [status])

  // The API rejected the refresh cookie mid-session (expired or revoked), or another tab signed out.
  useEffect(() => onSessionEnded(signOutLocally), [signOutLocally])

  // Error reports say whose session they came from (sign-in, reload, sign-out).
  useEffect(() => setReportedUser(user), [user])

  const login = useCallback(async (email: string, password: string) => {
    const auth = await authService.login(email, password)

    storeTokens(auth)

    try {
      setUser(await authService.me())
    } catch (error) {
      // Without the user there is no usable session; the form shows the error and they can retry.
      clearTokens()
      throw error
    }

    setStatus('signedIn')
  }, [])

  const logout = useCallback(async () => {
    // The API revokes the refresh token and clears its cookie (scripts can't touch an HttpOnly
    // cookie). Best effort: the local session ends even if the API can't be reached.
    await authService.logout().catch(() => undefined)

    signOutLocally()
  }, [signOutLocally])

  const value = useMemo<AuthContextValue>(() => ({ status, user, login, logout }), [status, user, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
