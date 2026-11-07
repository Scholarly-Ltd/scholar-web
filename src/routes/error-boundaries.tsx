import { useRouteError } from 'react-router'
import { ErrorFallback } from '@/components/errors/ErrorFallback'

/**
 * Errors outside a page: the guards, the layouts and the login page. The layout may be what
 * failed, so this fills the window.
 */
export function RootErrorBoundary() {
  const error = useRouteError()

  return <ErrorFallback error={error} fullScreen />
}

/**
 * Errors in a page, including its code failing to load. Renders inside MainLayout, so the top bar
 * and sidebar stay and the user can go to another page.
 */
export function PageErrorBoundary() {
  const error = useRouteError()

  return <ErrorFallback error={error} />
}
