/**
 * Base URL for API calls. Empty in development (same origin, proxied by Vite);
 * the API's App Service URL in deployed builds.
 */
export const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')
