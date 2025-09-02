import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { createAuth } from './auth'

// Note: configure ALLOWED_ORIGINS in production environment, e.g. "http://example.com,https://app.example.com"

const app = new Hono()

app.get('/api/', (c) => c.json({ name: 'Cloudflare' }))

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

export default app
