import * as authSchema from './auth-schema'
import * as appSchema from './app-schema'
import { drizzle } from 'drizzle-orm/d1'
import { user } from './auth-schema' // Import user schema directly for updateUserRoleToAdmin
import { eq } from 'drizzle-orm' // Import eq for the where clause

// Define the environment type for Cloudflare Workers
interface Env {
  DB: D1Database // Cloudflare D1 binding
  ADMIN_EMAILS?: string
  ALLOW_SIGN_UP?: string
  ALLOW_ANONYMOUS?: string
  // Add other environment variables as needed
}

export const schema = {
  ...authSchema,
  ...appSchema,
}

/**
 * Returns a Drizzle DB instance for the given environment.
 * @param {Env} env - The Cloudflare Worker environment object.
 * @returns {import("drizzle-orm/d1").DrizzleD1Database}
 * @throws {Error} If DB binding is not available.
 */
export function getDb(env: Env): import('drizzle-orm/d1').DrizzleD1Database {
  if (!env || !env.DB) {
    console.error('Environment or DB binding not available.')
    throw new Error('Environment or DB binding not available. Cannot create Drizzle DB instance.')
  }
  return drizzle(env.DB, { schema, logger: true })
}

/**
 * Updates the role of a user to 'admin' in the database.
 * This function handles getting the DB instance internally.
 * @param {Env} env - The Cloudflare Worker environment object.
 * @param {string} userEmail - The email of the user to update.
 * @returns {Promise<void>}
 */
export async function updateUserRoleToAdmin(env: Env, userEmail: string): Promise<void> {
  const db = getDb(env) // Get the DB instance internally
  await db
    .update(user)
    .set({ role: 'admin' }) // Hardcode 'admin' as per the use case
    .where(eq(user.email, userEmail))
}

export * from 'drizzle-orm'
export * from './auth-schema'
export * from './app-schema'
