import { fileURLToPath } from 'node:url'
import { mergeConfig, defineConfig, configDefaults } from 'vitest/config'
import viteConfig from './vite.config'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      root: fileURLToPath(new URL('./', import.meta.url)),
      include: ['src/**/__tests__/**/*.spec.ts'],
      passWithNoTests: true,
      exclude: [
        ...configDefaults.exclude,
        'e2e/**',
        'src/backend/**',
      ],
    },
  }),
)
