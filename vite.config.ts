/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base: GitHub Pages liefert die App unter /gipfeliiq/ aus
export default defineConfig({
  base: '/gipfeliiq/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
})
