import { APP_NAME } from './labels'

/**
 * Sentences the shared parts of the app show: errors, confirmations, progress. Validation messages
 * are in validation.ts.
 */

export const ERROR_MESSAGES = {
  // Anything thrown that isn't the API's own answer.
  generic: 'Something went wrong. Check your connection and try again.',
  offlineTitle: "You're offline",
  offlineDescription: "This page couldn't be loaded. It will open as soon as your connection is back.",
  loadFailedTitle: "This page couldn't be loaded",
  loadFailedDescription: `${APP_NAME} may have just been updated, or the connection dropped for a moment. Reload to try again.`,
  notFoundTitle: 'Page not found',
  notFoundDescription: "The page you're looking for doesn't exist or has moved.",
  unexpectedTitle: 'Something went wrong',
  unexpectedDescription:
    'An unexpected error stopped this page from working. Reload to try again; if it keeps happening, let your administrator know.',
  detailsSummary: 'Error details (development only)',
  // A step of Generate Paper whose board, grade or subject in the URL doesn't exist.
  notFoundInList: (name: string) => `${name} not found. Go back and choose one from the list.`,
} as const

export const CONFIRM_MESSAGES = {
  cannotUndo: "This can't be undone.",
  canActivateAgain: 'You can activate it again at any time.',
} as const

export const PROGRESS_MESSAGES = {
  loading: 'Loading…',
  // For a screen reader while a list's placeholders show: "Loading papers…".
  loadingItems: (what: string) => `Loading ${what.toLowerCase()}…`,
  signingIn: 'Signing you in…',
  signingOut: 'Signing out…',
  updating: `Updating ${APP_NAME} to the latest version…`,
} as const

export const ROW_ACTION_MESSAGES = {
  noActions: 'No actions available',
} as const
