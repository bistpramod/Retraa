import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'PORT')
  // Preserve the browser's Host header for Express's same-origin check.
  const target = 'http://127.0.0.1:' + (process.env.PORT || env.PORT || 4000)
  const proxy = {
    '/api': { target, changeOrigin: false },
    '/uploads': { target, changeOrigin: false },
  }
  return {
    plugins: [react()],
    server: { proxy },
    preview: { proxy },
  }
})
