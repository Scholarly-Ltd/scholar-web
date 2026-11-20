import { QueryCache, QueryClient } from '@tanstack/react-query'
import { toast } from '@/components/ui/toast'
import { ACTION_LABELS } from '@/constants/labels'
import { ApiError, errorMessage } from './api-error'

export const queryClient = new QueryClient({
  // Every failed load, on any page, is reported here and only here: pages show nothing in place of
  // what failed. Toasts with the same message share one id, so a page whose requests all fail
  // together (the API is down) shows it once, and its Try again reloads everything on screen that
  // failed. A 401 means the session has ended, and the app is already leaving for the sign-in page.
  queryCache: new QueryCache({
    onError: (error) => {
      if (!(error instanceof ApiError && error.status === 401)) {
        toast.error(error, {
          id: `request-error:${errorMessage(error)}`,
          action: { label: ACTION_LABELS.tryAgain, onClick: retryFailedQueries },
        })
      }
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      // Retry network blips, but not answers the API gave on purpose (400, 403, 404…).
      retry: (failureCount, error) => !(error instanceof ApiError && error.status < 500) && failureCount < 2,
    },
  },
})

function retryFailedQueries() {
  void queryClient.refetchQueries({ type: 'active', predicate: (query) => query.state.status === 'error' })
}
