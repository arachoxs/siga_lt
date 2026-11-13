import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  test: {
    globals: true,
    clearMocks: true,
    unstubEnvs: true,
    projects: [
      {
        extends: true,
        plugins: [react()],
        test: {
          name: 'frontend',
          environment: 'jsdom',
          setupFiles: ['test/setup.frontend.ts'],
          include: ['**/*.test.tsx'],
        },
      },
      {
        extends: true,
        test: {
          name: 'backend',
          environment: 'node',
          setupFiles: ['test/setup.backend.ts'],
          include: ['**/*.test.ts'],
        },
      },
    ],
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './'),
    },
  },
})
