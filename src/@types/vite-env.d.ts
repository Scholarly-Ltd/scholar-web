/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * The API's public URL for deployed builds; empty in development, where Vite proxies /api.
   */
  readonly VITE_API_URL?: string
  /**
   * Sentry's DSN; without it errors are only logged to the console.
   */
  readonly VITE_SENTRY_DSN?: string
  /**
   * The deployment's name in error reports: stage or production.
   */
  readonly VITE_APP_ENVIRONMENT?: string
  /**
   * The commit the build was made from (the workflows pass github.sha).
   */
  readonly VITE_APP_VERSION?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
