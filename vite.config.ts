/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base: GitHub Pages liefert die App unter /gipfeliiq/ aus
export default defineConfig({
  base: '/gipfeliiq/',
  plugins: [react()],
  // Alle ~1840 Fragen, Weltkarte, Länder-Umrisse und Foto-Angaben stecken bewusst im Bundle (gzip ~270 kB)
  build: { chunkSizeWarningLimit: 1000 },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
})
