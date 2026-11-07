/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * The API's public URL for deployed builds; empty in development, where Vite proxies /api.
   */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
