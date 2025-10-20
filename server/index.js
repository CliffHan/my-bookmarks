import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { createAuth, isTruthy, isUserEscalatable, mustAuth } from './auth'
import { updateUserRoleToAdmin } from './db/api'
import bookmarksApp from './bookmarks'
import tagsApp from './tags'

const app = new Hono()

// CORS configuration for all API routes
app.use(
  '/api/*',
  cors({
    origin: (origin, c) => {
      const allowedOrigins = (c.env.ALLOWED_ORIGINS || '').split(',').map((o) => o.trim()).filter(Boolean)
      if (allowedOrigins.length === 0) return '*' // Allow all if not configured
      return origin && allowedOrigins.includes(origin) ? origin : null
    },
    allowHeaders: ['Content-Type', 'Authorization'],
    allowMethods: ['POST', 'GET', 'PUT', 'DELETE', 'OPTIONS'],
    exposeHeaders: ['Content-Length'],
    maxAge: 600,
    credentials: true,
  })
)

// Initialize auth middleware for all requests
app.use('*', async (c, next) => {
  c.set('auth', createAuth(c.env))
  await next()
})

// Register API routes
app.route('/api/bookmarks', bookmarksApp)
app.route('/api/tags', tagsApp)
app.all('/api/auth/*', (c) => c.get('auth').handler(c.req.raw))

// --- Other specific routes ---

app.get('/api/config', (c) => {
  return c.json({
    allowSignUp: isTruthy(c.env.ALLOW_SIGN_UP),
    allowAnonymous: isTruthy(c.env.ALLOW_ANONYMOUS),
  })
})

app.post('/api/escalate-privilege', mustAuth, (async (c) => {
  const user = c.get('user')
  if (!isUserEscalatable(user, c.env)) {
    return c.text('Not eligible for privilege escalation', 403)
  }
  try {
    await updateUserRoleToAdmin(c.env, user.email)
    return c.text('Privileges escalated to admin', 200)
  } catch (error) {
    console.error('Error escalating privilege:', error)
    return c.text(error.message, 500)
  }
}))

export default app
