/**
 * A deploy replaces every hashed chunk, so a tab opened before it can't load the pages it hasn't
 * visited yet: the old chunk's URL is gone. Reloading the page fetches the new build.
 *
 * The error boundary that shows the failure does the reload (ErrorFallback), not Vite's event:
 * the router only moves to the new URL once the page's code has loaded, so reloading from the
 * event would reload the page the user was leaving and lose the one they asked for.
 */

// When the last automatic reload happened. Failing again this soon means reloading didn't help.
const RELOAD_AT_KEY = 'scholar.staleBuildReloadAt'
const RELOAD_COOLDOWN_MS = 30_000

// How each browser words a failed import (Chrome, Firefox, Safari), and Vite's failed CSS preload.
const CHUNK_ERROR_MESSAGE =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS/i

// The errors Vite reported as failed imports, so they're recognised whatever the browser's wording.
const failedImports = new WeakSet<Error>()

let reloading = false
const reloadListeners = new Set<() => void>()

/**
 * Whether an error is a page's code failing to load: after a deploy, or with the connection down.
 */
export function isChunkLoadError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false
  }

  return failedImports.has(error) || CHUNK_ERROR_MESSAGE.test(error.message)
}

/**
 * True once a reload for the new build has started and the page is about to be replaced.
 */
export function isReloadingForNewBuild(): boolean {
  return reloading
}

/**
 * Called when a reload for the new build starts, so the UI can say it's updating.
 */
export function onReloadForNewBuild(listener: () => void): () => void {
  reloadListeners.add(listener)

  return () => reloadListeners.delete(listener)
}

/**
 * Reloads the page to pick up the new build, unless that can't help: offline (the reload would fail
 * too), or it reloaded moments ago (the new build fails as well). Returns whether it reloaded, so
 * the caller can show the error instead.
 */
export function reloadForNewBuild(): boolean {
  if (reloading) {
    return true
  }

  if (!navigator.onLine) {
    return false
  }

  try {
    if (Date.now() - Number(sessionStorage.getItem(RELOAD_AT_KEY)) < RELOAD_COOLDOWN_MS) {
      return false
    }

    sessionStorage.setItem(RELOAD_AT_KEY, String(Date.now()))
  } catch {
    // Storage blocked: nothing would stop a reload loop, so leave reloading to the user.
    return false
  }

  reloading = true
  reloadListeners.forEach((listener) => listener())
  window.location.reload()

  return true
}

/**
 * Remembers each import Vite reports as failed, for isChunkLoadError. The event isn't cancelled
 * (that would resolve the import to undefined), so the error goes on to the error boundary.
 */
export function recordFailedImports(): void {
  window.addEventListener('vite:preloadError', (event) => {
    if (event.payload instanceof Error) {
      failedImports.add(event.payload)
    }
  })
}
