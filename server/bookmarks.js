import { Hono } from 'hono'
import { z } from 'zod'
import { zValidator } from '@hono/zod-validator'
import { getDb, getBookmarksWithTags, createBookmarkWithTags, updateBookmarkWithTags, deleteUserBookmark } from './db/api.js'
import { mustAuth, maybeAuth } from './auth'

/**
 * Fetches metadata (title, description) from a given URL.
 * @param {string} url The URL to fetch metadata from.
 * @returns {Promise<{title: string|null, description: string|null}>}
 */
async function fetchUrlMetadata(url) {
  let title = null
  let description = null
  console.log(`[Metadata] Starting fetch for URL: ${url}`)

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      },
    })

    console.log(`[Metadata] Fetch response status: ${response.status}`)
    if (!response.ok) {
      console.error(`[Metadata] Failed to fetch URL: ${response.status} ${response.statusText}`)
      return { title, description }
    }

    const rewriter = new HTMLRewriter()
      .on('title', {
        text(text) {
          if (text.text && !title) {
            title = text.text
            console.log(`[Metadata] Found title: ${title}`)
          }
        },
      })
      .on('meta[name="description"]', {
        element(element) {
          const content = element.getAttribute('content')
          if (content && !description) {
            description = content
            console.log(`[Metadata] Found description: ${description}`)
          }
        },
      })

    // Transform the response to run the rewriter
    await rewriter.transform(response).arrayBuffer() // Consume the stream

    console.log('[Metadata] Returning metadata:', { title, description })
    return { title, description }
  } catch (error) {
    console.error(`[Metadata] Error during metadata fetch for ${url}:`, error)
    return { title, description } // Return nulls on error
  }
}

const bookmarksApp = new Hono()

// GET /api/bookmarks - Fetch bookmarks (public or user-specific)
bookmarksApp.get('/', maybeAuth, async (c) => {
  const db = getDb(c.env)
  const user = c.get('user')
  const data = await getBookmarksWithTags(db, user?.id)
  return c.json(data)
})

// Zod schema for validating bookmark creation
const createBookmarkSchema = z.object({
  url: z.url(),
  title: z.string().optional(),
  description: z.string().nullable().optional(),
  favicon: z.string().nullable().optional(),
  isPublic: z.boolean().default(false),
  tags: z.array(z.string()).optional(),
})

// POST /api/bookmarks - Create a new bookmark
bookmarksApp.post('/', mustAuth, zValidator('json', createBookmarkSchema), async (c) => {
  const db = getDb(c.env)
  const user = c.get('user')
  let newBookmarkData = c.req.valid('json')

  // If title is missing, try to fetch it from the URL
  if (!newBookmarkData.title) {
    try {
      const metadata = await fetchUrlMetadata(newBookmarkData.url)
      // User-provided data (even if empty) takes precedence over fetched data.
      // We only add fetched data if the corresponding field is not in the original request.
      newBookmarkData.title = newBookmarkData.title || metadata.title || newBookmarkData.url
      newBookmarkData.description = newBookmarkData.description || metadata.description
    } catch (e) {
      console.error(`Metadata fetch failed for ${newBookmarkData.url}:`, e)
      // If fetching fails, use the URL as the title as a fallback
      if (!newBookmarkData.title) {
        newBookmarkData.title = newBookmarkData.url
      }
    }
  }

  try {
    const bookmark = await createBookmarkWithTags(db, user.id, newBookmarkData)
    return c.json(bookmark, 201)
  } catch (error) {
    if (error.message === 'URL_EXISTS') {
      return c.json({ message: 'This bookmark URL already exists.' }, 409) // 409 Conflict
    }
    console.error('Error creating bookmark:', error)
    return c.json({ message: 'Failed to create bookmark', error: error.message }, 500)
  }
})

// Zod schema for validating bookmark updates (all fields optional)
const updateBookmarkSchema = createBookmarkSchema.partial()

// PUT /api/bookmarks/:id - Update a bookmark
bookmarksApp.put('/:id', mustAuth, zValidator('json', updateBookmarkSchema), async (c) => {
  const db = getDb(c.env)
  const user = c.get('user')
  const bookmarkId = c.req.param('id')
  let updatedBookmarkData = c.req.valid('json')
  console.log(`Updating bookmark ${bookmarkId} with data:`, updatedBookmarkData)

  // If URL is changed and title is not provided, fetch new metadata
  if (updatedBookmarkData.url && !updatedBookmarkData.title) {
     try {
      const metadata = await fetchUrlMetadata(updatedBookmarkData.url)
      updatedBookmarkData.title = updatedBookmarkData.title || metadata.title || updatedBookmarkData.url
      updatedBookmarkData.description = updatedBookmarkData.description || metadata.description
    } catch (e) {
      console.error(`Metadata fetch failed for ${updatedBookmarkData.url}:`, e)
      if (!updatedBookmarkData.title) {
        updatedBookmarkData.title = updatedBookmarkData.url
      }
    }
  }

  try {
    const bookmark = await updateBookmarkWithTags(db, user.id, bookmarkId, updatedBookmarkData)
    if (!bookmark) {
      return c.json({ message: 'Bookmark not found or access denied' }, 404)
    }
    return c.json(bookmark)
  } catch (error) {
    console.error(`Error updating bookmark ${bookmarkId}:`, error)
    return c.json({ message: 'Failed to update bookmark', error: error.message }, 500)
  }
})

// DELETE /api/bookmarks/:id - Delete a bookmark
bookmarksApp.delete('/:id', mustAuth, async (c) => {
  const db = getDb(c.env)
  const user = c.get('user')
  const bookmarkId = c.req.param('id')

  try {
    const deletedBookmark = await deleteUserBookmark(db, user.id, bookmarkId)
    if (!deletedBookmark) {
      return c.json({ message: 'Bookmark not found or access denied' }, 404)
    }
    return c.json({ message: 'Bookmark deleted successfully', id: bookmarkId })
  } catch (error) {
    console.error(`Error deleting bookmark ${bookmarkId}:`, error)
    return c.json({ message: 'Failed to delete bookmark', error: error.message }, 500)
  }
})

export default bookmarksApp