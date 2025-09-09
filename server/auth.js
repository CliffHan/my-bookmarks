import { betterAuth } from 'better-auth'
import { customSession } from 'better-auth/plugins'
import { admin } from 'better-auth/plugins'
import { drizzle } from 'drizzle-orm/d1'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { schema } from './db'

// Helper to interpret env var strings more flexibly
const isTruthy = (value) => {
  if (!value) return false
  // Considers common "truthy" strings, case-insensitive
  return ['true', '1', 'yes', 'on'].includes(value.toLowerCase())
}

const isUserEscalatable = (user, env) => {
  const email = user?.email
  const adminEmails = (env?.ADMIN_EMAILS || '').split(',').map(e => e.trim())
  return email && (user.role === 'user') && adminEmails.includes(email)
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
    plugins: [
      admin(),
      customSession(async ({ user, session }) => {
        // TODO: remove debug codes later
        console.log('customSession(), user:', user)
        console.log('customSession(), session:', session)
        console.log('customSession(), env?.ADMIN_EMAILS:', env?.ADMIN_EMAILS)
        // check if user with email can be (and need to be) admin
        const privilegeEscalatable = isUserEscalatable(user, env)
        return {
          user: {
            ...user,
            privilegeEscalatable,
          },
          session,
        }
      }),
    ],
  })
}

// Export for CLI schema generation
export const auth = createAuth()

// Export for runtime usage
export { createAuth, isTruthy, isUserEscalatable }
