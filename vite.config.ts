import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      strictPort: true,
      // In development the app calls /api on its own origin and Vite forwards it to the API,
      // so there's no CORS or certificate setup. Deployed builds call VITE_API_URL directly.
      proxy: {
        '/api': {
          target: env.API_PROXY_TARGET || 'http://localhost:5198',
          changeOrigin: true,
          secure: false,
        },
      },
    },
  }
})
