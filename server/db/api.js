import { drizzle } from 'drizzle-orm/d1'
import { and, desc, eq, inArray, sql } from 'drizzle-orm'
import { schema } from './schema.ts' // Import the schema

const { user, bookmark, tag, bookmarkToTag } = schema

/**
 * Returns a Drizzle DB instance for the given environment.
 * @param {object} env - The Cloudflare Worker environment object.
 * @returns {object} // DrizzleD1Database type is removed for simplicity
 * @throws {Error} If DB binding is not available.
 */
export function getDb(env) {
  if (!env || !env.DB) {
    throw new Error('DB binding not available. Cannot create Drizzle DB instance.')
  }
  return drizzle(env.DB, { schema, logger: true })
}

// --- Tag Operations ---

async function findOrCreateTags(db, userId, tagNames) {
  if (tagNames.length === 0) return []

  const existingTags = await db.query.tag.findMany({
    where: and(eq(tag.userId, userId), inArray(tag.name, tagNames)),
  })

  const existingTagNames = new Set(existingTags.map((t) => t.name))
  const newTagNames = tagNames.filter((name) => !existingTagNames.has(name))

  let newTags = []
  if (newTagNames.length > 0) {
    const newTagObjects = newTagNames.map((name) => ({ userId, name }))
    newTags = await db.insert(tag).values(newTagObjects).returning()
  }

  return [...existingTags, ...newTags]
}

// --- Bookmark Operations ---

export async function getBookmarksWithTags(db, userId = null) {
  const bookmarkFilter = userId ? eq(bookmark.userId, userId) : eq(bookmark.isPublic, true)
  const foundBookmarks = await db.query.bookmark.findMany({
    where: bookmarkFilter,
    orderBy: [desc(bookmark.createdAt)],
  })

  if (foundBookmarks.length === 0) return { bookmarks: [], tags: [] }

  const bookmarkIds = foundBookmarks.map((bm) => bm.id)
  const userIds = [...new Set(foundBookmarks.map((bm) => bm.userId))]

  const foundTags = userIds.length > 0 ? await db.query.tag.findMany({ where: inArray(tag.userId, userIds) }) : []

  const relations = bookmarkIds.length > 0 ? await db.query.bookmarkToTag.findMany({ where: inArray(bookmarkToTag.bookmarkId, bookmarkIds) }) : []

  const bookmarkIdToTagIds = relations.reduce((acc, { bookmarkId, tagId }) => {
    if (!acc[bookmarkId]) acc[bookmarkId] = []
    acc[bookmarkId].push(tagId)
    return acc
  }, {})

  const bookmarksWithTagIds = foundBookmarks.map((bm) => ({
    ...bm,
    tags: bookmarkIdToTagIds[bm.id] || [],
  }))

  return { bookmarks: bookmarksWithTagIds, tags: foundTags }
}

export async function createBookmarkWithTags(db, userId, data) {
  // Check if the bookmark URL already exists for this user
  const existingBookmark = await db.query.bookmark.findFirst({
    where: and(eq(bookmark.userId, userId), eq(bookmark.url, data.url)),
  })

  if (existingBookmark) {
    throw new Error('URL_EXISTS')
  }

  const { tags: tagIds = [], ...bookmarkData } = data // Correctly name the variable

  // NOTE: This operation is NOT atomic due to Cloudflare D1's limitations on transactions.

  // 1. Insert the new bookmark.
  const [newBookmark] = await db.insert(bookmark).values({ ...bookmarkData, userId }).returning()

  // 2. If there are tags, insert the relations based on the provided tag IDs.
  if (tagIds.length > 0) {
    const relations = tagIds.map((id) => ({ bookmarkId: newBookmark.id, tagId: id }))
    await db.insert(bookmarkToTag).values(relations)
  }

  // 3. Return the new bookmark with the tag IDs.
  return { ...newBookmark, tags: tagIds }
}

export async function updateBookmarkWithTags(db, userId, bookmarkId, data) {
  const { tags: tagIds = [], ...bookmarkData } = data // Correctly name the variable

  // NOTE: This operation is NOT atomic due to Cloudflare D1's limitations on transactions.

  // 1. Update the bookmark first and ensure it belongs to the user.
  const [updatedBookmark] = await db
    .update(bookmark)
    .set({ ...bookmarkData, updatedAt: new Date() })
    .where(and(eq(bookmark.id, bookmarkId), eq(bookmark.userId, userId)))
    .returning()

  // If the bookmark doesn't exist or doesn't belong to the user, abort.
  if (!updatedBookmark) return null

  // 2. Delete all existing relations for this bookmark.
  await db.delete(bookmarkToTag).where(eq(bookmarkToTag.bookmarkId, bookmarkId))

  // 3. Insert the new relations based on the provided tag IDs.
  if (tagIds.length > 0) {
    const relations = tagIds.map((id) => ({ bookmarkId: bookmarkId, tagId: id }))
    await db.insert(bookmarkToTag).values(relations)
  }

  // 4. Return the updated bookmark with the new tag IDs.
  return { ...updatedBookmark, tags: tagIds }
}

export async function deleteUserBookmark(db, userId, bookmarkId) {
  const [deleted] = await db
    .delete(bookmark)
    .where(and(eq(bookmark.id, bookmarkId), eq(bookmark.userId, userId)))
    .returning()
  return deleted
}

// --- Standalone Tag CRUD ---

export async function getUserTags(db, userId) {
  return db.query.tag.findMany({ where: eq(tag.userId, userId), orderBy: [desc(tag.createdAt)] })
}

export async function addUserTag(db, userId, tagData) {
  const [newTag] = await db
    .insert(tag)
    .values({ ...tagData, userId })
    .returning()
  return newTag
}

export async function updateUserTag(db, userId, tagId, data) {
  const [updated] = await db
    .update(tag)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(tag.id, tagId), eq(tag.userId, userId)))
    .returning()
  return updated
}

export async function deleteUserTag(db, userId, tagId) {
  // Check if the tag is still in use
  const relations = await db.query.bookmarkToTag.findFirst({ where: eq(bookmarkToTag.tagId, tagId) })
  if (relations) {
    throw new Error('Tag is still in use and cannot be deleted.')
  }

  const [deleted] = await db.delete(tag).where(and(eq(tag.id, tagId), eq(tag.userId, userId))).returning()
  return deleted
}

// --- Admin Operations ---

export async function updateUserRoleToAdmin(env, userEmail) {
  const db = getDb(env)
  await db.update(user).set({ role: 'admin' }).where(eq(user.email, userEmail))
}
