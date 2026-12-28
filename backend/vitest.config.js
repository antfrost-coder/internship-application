/**
 * Vitest configuration.
 * - tests/unit: pure functions and models, no database.
 * - tests/integration: HTTP requests with Supertest against a real MongoDB test
 *   database (MONGO_URI_TEST). Files run one after another because they share it.
 * Coverage thresholds are enforced here: `npm run test:coverage` fails below 80%.
 */
import { defineConfig } from 'vitest/config'
import dotenv from 'dotenv'

dotenv.config({ quiet: true })

// Only for the tests: fast hashing and a throwaway signing key.
process.env.JWT_SECRET = 'test-only-secret'
process.env.BCRYPT_ROUNDS = '4'

export default defineConfig({
  test: {
    include: ['tests/**/*.test.js'],
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 60000,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.js'],
      exclude: ['src/index.js', 'src/db/seed.js', 'src/db/demoData.js'],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80
      }
    }
  }
})
