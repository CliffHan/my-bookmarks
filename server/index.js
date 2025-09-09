import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { createAuth, isTruthy, isUserEscalatable } from './auth'
import { updateUserRoleToAdmin } from './db'

// Note: some env should be set in production environment, e.g.
//   ALLOWED_ORIGINS="http://example.com,https://app.example.com"
//   ALLOW_SIGN_UP=false
//   ALLOW_ANONYMOUS=true
//   ADMIN_EMAILS="test@example.com,test2@example.com"

const app = new Hono()

app.get('/api/config.js', (c) => {
  const appConfig = {
    allowSignUp: isTruthy(c.env.ALLOW_SIGN_UP),
    allowAnonymous: isTruthy(c.env.ALLOW_ANONYMOUS),
  }
  const scriptContent = `window.__APP_CONFIG__ = ${JSON.stringify(appConfig)};`
  return c.body(scriptContent, 200, {
    'Content-Type': 'application/javascript; charset=UTF-8',
  })
})

// CORS configuration for auth routes
app.use(
  '/api/auth/**',
  cors({
    // prettier-ignore
    origin: (origin, c) => {
	  // read allowed origins from environment variable
      const allowedOrigins = (c.env.ALLOWED_ORIGINS || '').split(',').map((o) => o.trim()).filter(Boolean)
      // when ALLOWED_ORIGINS not configured, allow all
      if (allowedOrigins.length === 0) { return '*' }
      // check if origin allowed and return
	  return (origin && allowedOrigins.includes(origin)) ? origin : null
    },
    allowHeaders: ['Content-Type', 'Authorization'],
    allowMethods: ['POST', 'GET', 'OPTIONS'],
    exposeHeaders: ['Content-Length'],
    maxAge: 600,
    credentials: true,
  })
)

// Middleware to initialize auth instance for each request
app.use('*', async (c, next) => {
  const auth = createAuth(c.env)
  c.set('auth', auth)
  await next()
})

// Handle all auth routes
app.all('/api/auth/*', async (c) => {
  const auth = c.get('auth')
  return auth.handler(c.req.raw)
})

function withAuth(handler /* (c, session, user) => response */) {
  return async (c) => {
    const auth = c.get('auth')
    try {
      const result = await auth.api.getSession({
        headers: c.req.raw.headers,
      })
      if (result?.session && result?.user) {
        return handler(c, result.session, result.user)
      } else {
        return c.text('User not signed-in, refused', 401)
      }
    } catch (error) {
      return c.text(error.message, 500)
    }
  }
}

app.post(
  '/api/escalate-privilege',
  withAuth(async (c, _session, user) => {
    // Check if the user is eligible for privilege escalation based on the session flag
    if (!isUserEscalatable(user, c.env)) {
      return c.text('Not eligible for privilege escalation', 403)
    }

    try {
      // Update user role using the encapsulated function, passing c.env
      await updateUserRoleToAdmin(c.env, user.email)
      return c.text('Privileges escalated to admin', 200)
    } catch (error) {
      console.error('Error escalating privilege:', error)
      return c.text(error.message, 500)
    }
  })
)

// test this with next line in browser console::
// fetch("/api/protected").then(r => r.text().then(t => console.log("Status:", r.status, "Body:", t)))
app.get('/api/protected', async (c) => {
  const auth = c.get('auth')
  try {
    const session = await auth.api.getSession({
      headers: c.req.raw.headers,
    })
    if (session?.session && session?.user) {
      return c.text('User signed-in, not implemented yet', 501)
    } else {
      return c.text('User not signed-in, refused', 401)
    }
  } catch (error) {
    return c.text(error.message, 500)
  }
})

export default app
