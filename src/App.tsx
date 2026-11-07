import { QueryClientProvider } from '@tanstack/react-query'
import { type ClientOnErrorFunction, RouterProvider } from 'react-router'
import { AppErrorBoundary } from '@/components/errors/AppErrorBoundary'
import { Toaster } from '@/components/ui/Toaster'
import { AuthProvider } from '@/context/AuthProvider'
import { router } from '@/routes'
import { logError } from '@/services/error-reporting'
import { queryClient } from '@/services/query-client'

// Called once for each error a route's boundary catches (a render, or a page failing to load).
// The boundaries only show the error; they re-render, so they'd log it more than once.
const logRouteError: ClientOnErrorFunction = (error, { pattern, errorInfo }) =>
  logError(error, { route: pattern, componentStack: errorInfo?.componentStack })

export function App() {
  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RouterProvider router={router} onError={logRouteError} />
        </AuthProvider>
        <Toaster />
      </QueryClientProvider>
    </AppErrorBoundary>
  )
}
