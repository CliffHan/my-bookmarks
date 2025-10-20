import { betterAuth } from 'better-auth'
import { customSession } from 'better-auth/plugins'
import { admin } from 'better-auth/plugins'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { getDb } from './db/api.js'

// Helper to interpret env var strings more flexibly
export const isTruthy = (value) => {
  if (!value) return false
  return ['true', '1', 'yes', 'on'].includes(value.toLowerCase())
}

export const isUserEscalatable = (user, env) => {
  const email = user?.email
  const adminEmails = (env?.ADMIN_EMAILS || '').split(',').map((e) => e.trim())
  return email && user.role === 'user' && adminEmails.includes(email)
}

// Single auth configuration that handles both CLI and runtime scenarios
export function createAuth(env) {
  const allowSignUp = isTruthy(env?.ALLOW_SIGN_UP)
  const db = env ? getDb(env) : {}
  return betterAuth({
    database: drizzleAdapter(db, { provider: 'sqlite' }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: !allowSignUp,
      requireEmailVerification: false,
    },
    plugins: [
      admin(),
      customSession(async ({ user, session }) => {
        const privilegeEscalatable = isUserEscalatable(user, env)
        return { user: { ...user, privilegeEscalatable }, session }
      }),
    ],
  })
}

// --- Auth Middleware for Hono ---

export async function mustAuth(c, next) {
  const auth = c.get('auth')
  try {
    const result = await auth.api.getSession({ headers: c.req.raw.headers })
    if (!(result?.session && result?.user)) {
      return c.json({ message: 'User not signed-in' }, 401)
    }
    c.set('session', result.session)
    c.set('user', result.user)
  } catch (error) {
    console.error('Error fetching session in mustAuth:', error)
    return c.json({ message: error.message }, 500)
  }
  await next()
}

export async function maybeAuth(c, next) {
  const auth = c.get('auth')
  try {
    const result = await auth.api.getSession({ headers: c.req.raw.headers })
    c.set('session', result?.session)
    c.set('user', result?.user)
  } catch (error) {
    console.log('Error fetching session in maybeAuth:', error)
  }
  await next()
}

// export function withAuth(handler) {
//   return async (c, next) => {
//     const auth = c.get('auth')
//     try {
//       const result = await auth.api.getSession({ headers: c.req.raw.headers })
//       if (result?.session && result?.user) {
//         c.set('session', result.session)
//         c.set('user', result.user)
//         return handler(c, next)
//       } else {
//         return c.json({ message: 'User not signed-in' }, 401)
//       }
//     } catch (error) {
//       return c.json({ message: error.message }, 500)
//     }
//   }
// }

// export function withOptionalAuth(handler) {
//   return async (c, next) => {
//     const auth = c.get('auth')
//     try {
//       const result = await auth.api.getSession({ headers: c.req.raw.headers })
//       if (result?.session && result?.user) {
//         c.set('session', result.session)
//         c.set('user', result.user)
//       }
//     } catch (error) {
//       // Log error but don't block if session fetching fails
//       console.error('Error fetching session in withOptionalAuth:', error)
//     }
//     return handler(c, next)
//   }
// }

// Export for CLI schema generation
export const auth = createAuth()
