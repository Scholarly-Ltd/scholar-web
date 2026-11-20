import { APP_ENVIRONMENT, APP_VERSION, SENTRY_DSN } from '@/constants/env'

type Sentry = typeof import('./sentry')

/**
 * The error monitor, once it has loaded. Sentry is loaded only when a DSN is configured, and as its
 * own chunk after the first render, so it never delays the app or costs anything without one.
 * Errors and the user set before it arrives wait for it on this promise.
 */
let monitor: Promise<Sentry | null> = Promise.resolve(null)

/**
 * Starts the error monitor. It also reports errors no boundary sees (an unhandled promise
 * rejection, an error in an event handler) on its own.
 */
export function startErrorReporting(): void {
  if (!SENTRY_DSN) {
    return
  }

  monitor = import('./sentry')
    .then((sentry) => {
      sentry.init({ dsn: SENTRY_DSN, environment: APP_ENVIRONMENT, release: APP_VERSION })

      return sentry
    })
    // Blocked by an ad blocker, or offline: the app works the same, errors go to the console only.
    .catch(() => null)
}

/**
 * Where every error the app's error boundaries catch is sent: the console, and the error monitor
 * when one is configured.
 */
export function logError(error: unknown, context: Record<string, unknown> = {}): void {
  console.error(error, context)

  void monitor.then((sentry) => sentry?.captureException(error, { extra: context }))
}

/**
 * Who is signed in, attached to every report from now on; null on sign-out. Only ids are sent,
 * never names or email addresses: they're enough to find the account, and keep personal data
 * out of a third-party service.
 */
export function setReportedUser(user: { id: string; institute?: { id?: number } } | null): void {
  void monitor.then((sentry) => {
    sentry?.setUser(user && { id: user.id })
    sentry?.setTag('institute', user?.institute?.id)
  })
}
