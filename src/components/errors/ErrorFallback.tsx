import { clsx } from 'clsx'
import { FileQuestion, type LucideIcon, RefreshCw, TriangleAlert, WifiOff } from 'lucide-react'
import { useEffect, useLayoutEffect, useSyncExternalStore } from 'react'
import { isRouteErrorResponse } from 'react-router'
import { Button } from '@/components/ui/Button'
import { PageSpinner } from '@/components/ui/Spinner'
import { ROUTES } from '@/routes/paths'
import { isChunkLoadError, isReloadingForNewBuild, onReloadForNewBuild, reloadForNewBuild } from '@/services/stale-build'

type ErrorKind = 'updating' | 'offline' | 'loadFailed' | 'notFound' | 'unexpected'

const messages: Record<Exclude<ErrorKind, 'updating'>, { icon: LucideIcon; title: string; description: string }> = {
  offline: {
    icon: WifiOff,
    title: "You're offline",
    description: "This page couldn't be loaded. It will open as soon as your connection is back.",
  },
  loadFailed: {
    icon: RefreshCw,
    title: "This page couldn't be loaded",
    description: 'Scholar may have just been updated, or the connection dropped for a moment. Reload to try again.',
  },
  notFound: {
    icon: FileQuestion,
    title: 'Page not found',
    description: "The page you're looking for doesn't exist or has moved.",
  },
  unexpected: {
    icon: TriangleAlert,
    title: 'Something went wrong',
    description: 'An unexpected error stopped this page from working. Reload to try again; if it keeps happening, let your administrator know.',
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
    return <PageSpinner label="Updating Scholar to the latest version…" fullScreen={fullScreen} />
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
            {kind === 'offline' ? 'Try again' : 'Reload page'}
          </Button>
        )}
        {/* A full page load, not a router link: it also clears whatever state broke. */}
        <a href={ROUTES.home} className="text-sm font-medium text-brand-600 hover:text-brand-700">
          Go to the dashboard
        </a>
      </div>

      {import.meta.env.DEV && kind === 'unexpected' && <ErrorDetails error={error} />}
    </div>
  )
}

// Development builds only: the error itself, so it can be fixed without opening the console.
function ErrorDetails({ error }: { error: unknown }) {
  const text = error instanceof Error ? (error.stack ?? error.message) : isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : String(error)

  return (
    <details className="mt-4 w-full max-w-2xl text-left">
      <summary className="cursor-pointer text-xs font-medium text-gray-500">Error details (development only)</summary>
      <pre className="mt-2 overflow-auto rounded-lg bg-gray-900 p-3 text-xs whitespace-pre-wrap text-gray-100">{text}</pre>
    </details>
  )
}
