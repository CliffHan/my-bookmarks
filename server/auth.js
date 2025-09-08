import { betterAuth } from 'better-auth'
import { drizzle } from 'drizzle-orm/d1'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { schema } from './db'

// Helper to interpret env var strings more flexibly
const isTruthy = (value) => {
  if (!value) return false
  // Considers common "truthy" strings, case-insensitive
  return ['true', '1', 'yes', 'on'].includes(value.toLowerCase())
}

// Single auth configuration that handles both CLI and runtime scenarios
function createAuth(env) {
  const allowSignUp = isTruthy(env?.ALLOW_SIGN_UP)
  const allowAnonymous = isTruthy(env?.ALLOW_ANONYMOUS)
  console.log('createAuth(), allowSignUp', allowSignUp)
  console.log('createAuth(), allowAnonymous', allowAnonymous)
  // Use actual DB for runtime, empty object for CLI
  const db = env ? drizzle(env.DB, { schema, logger: true }) : {}
  return betterAuth({
    database: drizzleAdapter(db, {
      provider: 'sqlite', // or "mysql", "sqlite"
    }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: !allowSignUp,
      requireEmailVerification: false,
    },
  })
}

// Export for CLI schema generation
export const auth = createAuth()

// Export for runtime usage
export { createAuth, isTruthy }
