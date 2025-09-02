import { betterAuth } from 'better-auth'
import { drizzle } from 'drizzle-orm/d1'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { schema } from './db'

// Single auth configuration that handles both CLI and runtime scenarios
function createAuth(env) {
  // Use actual DB for runtime, empty object for CLI
  const disableSignUp = !!env?.DISABLE_SIGN_UP
  const db = env ? drizzle(env.DB, { schema, logger: true }) : {}
  return betterAuth({
    database: drizzleAdapter(db, {
      provider: 'sqlite', // or "mysql", "sqlite"
    }),
    emailAndPassword: {
      enabled: true,
      disableSignUp,
      requireEmailVerification: false,
    },
  })
}

// Export for CLI schema generation
export const auth = createAuth()

// Export for runtime usage
export { createAuth }
