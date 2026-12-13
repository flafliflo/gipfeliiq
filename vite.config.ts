/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base: GitHub Pages liefert die App unter /gipfeliiq/ aus
export default defineConfig({
  base: '/gipfeliiq/',
  plugins: [react()],
  // Alle ~1800 Fragen, Weltkarte und Länder-Umrisse stecken bewusst im Bundle (offline spielbar, gzip ~260 kB)
  build: { chunkSizeWarningLimit: 900 },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
})
