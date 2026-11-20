import { Navigate, Outlet, useLocation } from 'react-router'
import { PageSpinner } from '@/components/ui/Spinner'
import { PROGRESS_MESSAGES } from '@/constants/messages'
import { useAuth } from '@/hooks/useAuth'
import { ROUTES } from './paths'

/**
 * Renders the child routes only for a signed-in user; otherwise sends them to /login and
 * remembers where they were going.
 */
export function RequireAuth() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return <PageSpinner label={PROGRESS_MESSAGES.signingIn} fullScreen />
  }

  if (status === 'signedOut') {
    return <Navigate to={ROUTES.login} replace state={{ from: location.pathname + location.search }} />
  }

  return <Outlet />
}

/**
 * Pages for signed-out users only (the login page). Once signed in, the user goes back to the
 * page RequireAuth sent them from, or the dashboard. This is the only post-login redirect.
 */
export function GuestOnly() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return <PageSpinner fullScreen />
  }

  if (status === 'signedIn') {
    const returnTo = (location.state as { from?: string } | null)?.from ?? ROUTES.home

    return <Navigate to={returnTo} replace />
  }

  return <Outlet />
}
