/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base: GitHub Pages liefert die App unter /gipfeliiq/ aus
export default defineConfig({
  base: '/gipfeliiq/',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1000 },
  test: {
    maxWorkers: '50%',
    projects: [
      {
        extends: true,
        test: {
          name: 'node',
          environment: 'node',
          include: ['src/**/*.test.ts'],
          exclude: ['src/**/identity.test.ts', 'src/**/best-scores.test.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'jsdom',
          testTimeout: 15000,
          environment: 'jsdom',
          include: ['src/**/*.test.tsx', 'src/**/identity.test.ts', 'src/**/best-scores.test.ts'],
          setupFiles: ['./src/test-setup.ts'],
        },
      },
    ],
  },
})
