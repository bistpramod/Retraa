import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'PORT')
  const api = 'http://127.0.0.1:' + (process.env.PORT || env.PORT || 4000)
  return {
    plugins: [react()],
    server: { proxy: { '/api': api, '/uploads': api } },
    preview: { proxy: { '/api': api, '/uploads': api } },
  }
})
