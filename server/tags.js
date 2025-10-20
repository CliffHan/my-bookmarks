import { Hono } from 'hono'
import { z } from 'zod'
import { zValidator } from '@hono/zod-validator'
import { getDb, getUserTags, addUserTag, updateUserTag, deleteUserTag } from './db/api.js'
import { mustAuth } from './auth'

const tagsApp = new Hono()

// GET /api/tags - Fetch all tags for the current user
tagsApp.get('/', mustAuth, async (c) => {
  const db = getDb(c.env)
  const user = c.get('user')
  const tags = await getUserTags(db, user.id)
  return c.json(tags)
})

// Zod schema for validating tag creation
const createTagSchema = z.object({
  name: z.string().min(1),
  icon: z.string().optional(),
})

// POST /api/tags - Create a new tag
tagsApp.post('/', mustAuth, zValidator('json', createTagSchema), async (c) => {
  const db = getDb(c.env)
  const user = c.get('user')
  const newTagData = c.req.valid('json')

  try {
    const newTag = await addUserTag(db, user.id, newTagData)
    return c.json(newTag, 201)
  } catch (error) {
    console.error('Error creating tag:', error)
    // Handle potential unique constraint errors
    if (error.message.includes('UNIQUE constraint failed')) {
      return c.json({ message: 'A tag with this name already exists.' }, 409)
    }
    return c.json({ message: 'Failed to create tag', error: error.message }, 500)
  }
})

// Zod schema for validating tag updates
const updateTagSchema = z.object({
  name: z.string().min(1).optional(),
  icon: z.string().optional(),
})

// PUT /api/tags/:id - Update a tag
tagsApp.put('/:id', mustAuth, zValidator('json', updateTagSchema), async (c) => {
  const db = getDb(c.env)
  const user = c.get('user')
  const tagId = c.req.param('id')
  const updatedTagData = c.req.valid('json')

  try {
    const tag = await updateUserTag(db, user.id, tagId, updatedTagData)
    if (!tag) {
      return c.json({ message: 'Tag not found or access denied' }, 404)
    }
    return c.json(tag)
  } catch (error) {
    console.error(`Error updating tag ${tagId}:`, error)
    return c.json({ message: 'Failed to update tag', error: error.message }, 500)
  }
})

// DELETE /api/tags/:id - Delete a tag
tagsApp.delete('/:id', mustAuth, async (c) => {
  const db = getDb(c.env)
  const user = c.get('user')
  const tagId = c.req.param('id')

  try {
    const deletedTag = await deleteUserTag(db, user.id, tagId)
    if (!deletedTag) {
      return c.json({ message: 'Tag not found or access denied' }, 404)
    }
    return c.json({ message: 'Tag deleted successfully', id: tagId })
  } catch (error) {
    // Handle specific error for tag in use
    if (error.message.includes('Tag is still in use')) {
      return c.json({ message: error.message }, 409) // 409 Conflict
    }
    console.error(`Error deleting tag ${tagId}:`, error)
    return c.json({ message: 'Failed to delete tag', error: error.message }, 500)
  }
})

export default tagsApp