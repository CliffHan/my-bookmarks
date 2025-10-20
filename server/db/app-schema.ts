import { sqliteTable, text, integer, uniqueIndex, primaryKey } from 'drizzle-orm/sqlite-core'
import { relations } from 'drizzle-orm'
import * as authSchema from './auth-schema' // Changed import
import { v7 as uuidv7 } from 'uuid'

// --- Bookmark Table ---
export const bookmark = sqliteTable(
  'bookmark',
  {
    id: text('id').$defaultFn(() => uuidv7()), // use UUIDv7

    userId: text('user_id')
      .notNull()
      .references(() => authSchema.user.id, { onDelete: 'cascade' }), // Changed reference

    url: text('url').notNull(),
    title: text('title').notNull(),
    description: text('description'),

    // New fields based on user feedback
    favicon: text('favicon'), // Nullable, as parsing might fail
    isPublic: integer('is_public', { mode: 'boolean' }).default(false).notNull(), // Default to private

    createdAt: integer('created_at', { mode: 'timestamp' })
      .$defaultFn(() => new Date())
      .notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' })
      .$defaultFn(() => new Date())
      .notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.id] }),
    uniqueIndex('user_id_url_unq').on(table.userId, table.url),
  ]
);

// --- Tag Table ---
export const tag = sqliteTable(
  'tag',
  {
    id: text('id').$defaultFn(() => uuidv7()), // use UUIDv7

    userId: text('user_id')
      .notNull()
      .references(() => authSchema.user.id, { onDelete: 'cascade' }), // Changed reference

    name: text('name').notNull(),
    icon: text('icon'), // Nullable, as parsing might fail

    createdAt: integer('created_at', { mode: 'timestamp' })
      .$defaultFn(() => new Date())
      .notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' })
      .$defaultFn(() => new Date())
      .notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.id] }),
    uniqueIndex('tags_user_id_name_unq').on(table.userId, table.name),
  ]
);

// --- Junction Table for Many-to-Many: Bookmarks <-> Tags ---
export const bookmarkToTag = sqliteTable(
  'bookmark_to_tag',
  {
    bookmarkId: text('bookmark_id')
      .notNull()
      .references(() => bookmark.id, { onDelete: 'cascade' }),

    tagId: text('tag_id')
      .notNull()
      .references(() => tag.id, { onDelete: 'cascade' }),
  },
  (t) => [primaryKey({ columns: [t.bookmarkId, t.tagId] })]
);

// --- Drizzle Relations ---

export const bookmarkRelations = relations(bookmark, ({ one, many }) => ({
  user: one(authSchema.user, {
    fields: [bookmark.userId],
    references: [authSchema.user.id],
  }),
  // Existing relation to junction table
  bookmarkToTags: many(bookmarkToTag),
}));

export const tagRelations = relations(tag, ({ one, many }) => ({
  user: one(authSchema.user, {
    fields: [tag.userId],
    references: [authSchema.user.id],
  }),
  // Existing relation to junction table
  bookmarkToTags: many(bookmarkToTag),
}));

export const bookmarkToTagRelations = relations(bookmarkToTag, ({ one }) => ({
  bookmark: one(bookmark, {
    fields: [bookmarkToTag.bookmarkId],
    references: [bookmark.id],
  }),
  tag: one(tag, {
    fields: [bookmarkToTag.tagId],
    references: [tag.id],
  }),
}));
