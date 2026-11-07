/**
 * Where every error the app's error boundaries catch is sent. Only the console for now; an error
 * monitor (Application Insights, Sentry) plugs in here, and nowhere else.
 */
export function logError(error: unknown, context: Record<string, unknown> = {}): void {
  console.error(error, context)
}
