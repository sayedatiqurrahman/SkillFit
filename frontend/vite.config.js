import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    // Frontend theke /api/... call backend (http://localhost:5000) e jabe, CORS jhamela nei
    proxy: {
      '/api': { target: 'http://localhost:5000', changeOrigin: true },
    },
  },
})