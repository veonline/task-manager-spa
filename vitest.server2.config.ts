import { fileURLToPath } from 'node:url'
import { defineConfig, configDefaults } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    root: fileURLToPath(new URL('./', import.meta.url)),
    include: ['src/backend/__tests__/server2/**/*.spec.ts'],
    passWithNoTests: true,
    exclude: [...configDefaults.exclude, 'e2e/**'],
  },
})
