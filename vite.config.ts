import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const googleKey = env.VITE_GOOGLE_PLACES_API_KEY ?? ''
  const openaiKey = (env.VITE_OPENAI_API_KEY ?? env.OPENAI_API_KEY ?? '').trim()
  /** True when dev proxy can attach a key (VITE_ or server-only OPENAI_API_KEY). */
  const frankOpenAiBackend = !!openaiKey

  const openaiProxy = {
    target: 'https://api.openai.com',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/openai-v1/, '/v1'),
    configure: (proxy: { on: (e: string, fn: (...args: unknown[]) => void) => void }) => {
      proxy.on('proxyReq', (proxyReq: { setHeader: (k: string, v: string) => void }) => {
        if (openaiKey) proxyReq.setHeader('Authorization', `Bearer ${openaiKey}`)
      })
    },
  }

  return {
    define: {
      __FRANK_OPENAI_BACKEND__: JSON.stringify(frankOpenAiBackend),
    },
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '/npi-registry': {
          target: 'https://npiregistry.cms.hhs.gov',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/npi-registry/, '/api'),
        },
        '/google-maps-api': {
          target: 'https://maps.googleapis.com',
          changeOrigin: true,
          rewrite: (path) => {
            const rest = path.replace(/^\/google-maps-api\/?/, '').replace(/^\//, '')
            const apiPath = `/maps/api/${rest}`
            const join = apiPath.includes('?') ? '&' : '?'
            return `${apiPath}${join}key=${encodeURIComponent(googleKey)}`
          },
        },
        '/openai-v1': openaiProxy,
      },
    },
    preview: {
      proxy: {
        '/npi-registry': {
          target: 'https://npiregistry.cms.hhs.gov',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/npi-registry/, '/api'),
        },
        '/google-maps-api': {
          target: 'https://maps.googleapis.com',
          changeOrigin: true,
          rewrite: (path) => {
            const rest = path.replace(/^\/google-maps-api\/?/, '').replace(/^\//, '')
            const apiPath = `/maps/api/${rest}`
            const join = apiPath.includes('?') ? '&' : '?'
            return `${apiPath}${join}key=${encodeURIComponent(googleKey)}`
          },
        },
        '/openai-v1': openaiProxy,
      },
    },
  }
})
