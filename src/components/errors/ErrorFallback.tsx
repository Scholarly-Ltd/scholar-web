import { clsx } from 'clsx'
import { FileQuestion, type LucideIcon, RefreshCw, TriangleAlert, WifiOff } from 'lucide-react'
import { useEffect, useLayoutEffect, useSyncExternalStore } from 'react'
import { isRouteErrorResponse } from 'react-router'
import { Button } from '@/components/ui/Button'
import { PageSpinner } from '@/components/ui/Spinner'
import { ACTION_LABELS } from '@/constants/labels'
import { ERROR_MESSAGES, PROGRESS_MESSAGES } from '@/constants/messages'
import { ROUTES } from '@/routes/paths'
import { isChunkLoadError, isReloadingForNewBuild, onReloadForNewBuild, reloadForNewBuild } from '@/services/stale-build'

type ErrorKind = 'updating' | 'offline' | 'loadFailed' | 'notFound' | 'unexpected'

const messages: Record<Exclude<ErrorKind, 'updating'>, { icon: LucideIcon; title: string; description: string }> = {
  offline: {
    icon: WifiOff,
    title: ERROR_MESSAGES.offlineTitle,
    description: ERROR_MESSAGES.offlineDescription,
  },
  loadFailed: {
    icon: RefreshCw,
    title: ERROR_MESSAGES.loadFailedTitle,
    description: ERROR_MESSAGES.loadFailedDescription,
  },
  notFound: {
    icon: FileQuestion,
    title: ERROR_MESSAGES.notFoundTitle,
    description: ERROR_MESSAGES.notFoundDescription,
  },
  unexpected: {
    icon: TriangleAlert,
    title: ERROR_MESSAGES.unexpectedTitle,
    description:
      ERROR_MESSAGES.unexpectedDescription,
  },
}

function kindOf(error: unknown, reloading: boolean): ErrorKind {
  if (isRouteErrorResponse(error) && error.status === 404) {
    return 'notFound'
  }

  if (!isChunkLoadError(error)) {
    return 'unexpected'
  }

  // A page's code failed to load: a deploy replaced it, or the connection is down.
  if (reloading) {
    return 'updating'
  }

  return navigator.onLine ? 'loadFailed' : 'offline'
}

interface ErrorFallbackProps {
  error: unknown
  // Fill the window, when the layout failed too. Without it, fills the page area beside the sidebar.
  fullScreen?: boolean
}

/**
 * What an error boundary shows instead of what failed. It needs no router or providers, so the
 * boundary above them can use it too.
 */
export function ErrorFallback({ error, fullScreen = false }: ErrorFallbackProps) {
  const chunkError = isChunkLoadError(error)
  const reloading = useSyncExternalStore(onReloadForNewBuild, isReloadingForNewBuild)

  // Before paint, so the user sees "Updating" and never a flash of the error. The router is on the
  // URL the user asked for by now, so the reload opens that page, not the one they were leaving.
  useLayoutEffect(() => {
    if (chunkError) {
      reloadForNewBuild()
    }
  }, [chunkError])

  const kind = kindOf(error, reloading)

  useEffect(() => {
    if (kind !== 'offline') {
      return
    }

    // Load the page by itself once the connection is back.
    const reload = () => window.location.reload()
    window.addEventListener('online', reload)

    return () => window.removeEventListener('online', reload)
  }, [kind])

  if (kind === 'updating') {
    return <PageSpinner label={PROGRESS_MESSAGES.updating} fullScreen={fullScreen} />
  }

  const { icon: Icon, title, description } = messages[kind]

  return (
    <div className={clsx('flex flex-col items-center justify-center gap-3 px-4 text-center', fullScreen ? 'min-h-dvh' : 'flex-1 py-16')}>
      <div className="mb-1 rounded-full bg-brand-50 p-3 text-brand-600">
        <Icon aria-hidden className="size-6" />
      </div>
      <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
      <p className="max-w-md text-sm text-gray-500">{description}</p>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
        {kind !== 'notFound' && (
          <Button onClick={() => window.location.reload()}>
            <RefreshCw aria-hidden className="size-4" />
            {kind === 'offline' ? ACTION_LABELS.tryAgain : ACTION_LABELS.reloadPage}
          </Button>
        )}
        {/* A full page load, not a router link: it also clears whatever state broke. */}
        <a href={ROUTES.home} className="text-sm font-medium text-brand-600 hover:text-brand-700">
          {ACTION_LABELS.goToDashboard}
        </a>
      </div>

      {import.meta.env.DEV && kind === 'unexpected' && <ErrorDetails error={error} />}
    </div>
  )
}

// Development builds only: the error itself, so it can be fixed without opening the console.
function ErrorDetails({ error }: { error: unknown }) {
  const text =
    error instanceof Error
      ? (error.stack ?? error.message)
      : isRouteErrorResponse(error)
        ? `${error.status} ${error.statusText}`
        : String(error)

  return (
    <details className="mt-4 w-full max-w-2xl text-left">
      <summary className="cursor-pointer text-xs font-medium text-gray-500">{ERROR_MESSAGES.detailsSummary}</summary>
      <pre className="mt-2 overflow-auto rounded-lg bg-gray-900 p-3 text-xs whitespace-pre-wrap text-gray-100">{text}</pre>
    </details>
  )
}
