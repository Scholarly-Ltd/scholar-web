/**
 * Base URL for API calls. Empty in development (same origin, proxied by Vite);
 * the API's App Service URL in deployed builds.
 */
export const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

/**
 * The error monitor's (Sentry's) DSN. Unset, errors go to the console only and Sentry is never loaded.
 */
export const SENTRY_DSN = import.meta.env.VITE_SENTRY_DSN || undefined

/**
 * Which deployment this build is (stage, production), so the error monitor keeps their errors apart.
 */
export const APP_ENVIRONMENT = import.meta.env.VITE_APP_ENVIRONMENT || import.meta.env.MODE

/**
 * The commit this build was made from, so an error can be traced to the deploy that introduced it.
 */
export const APP_VERSION = import.meta.env.VITE_APP_VERSION || undefined
