import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // GitHub Pages phục vụ tại https://<user>.github.io/<repo>/
  base: '/quanlytaisan/',
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
  },
})

