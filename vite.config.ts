/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base: GitHub Pages liefert die App unter /gipfeliiq/ aus
export default defineConfig({
  base: '/gipfeliiq/',
  plugins: [react()],
  // Alle ~1270 Fragen stecken bewusst im Bundle (offline spielbar), darum ist es grösser als 500 kB
  build: { chunkSizeWarningLimit: 700 },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
})
