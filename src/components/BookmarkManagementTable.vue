<script setup>
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useBookmarksStore } from '@/stores/bookmarks.js'
import { Button } from '@/components/ui/button'
import { toast } from 'vue-sonner'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableEmpty } from '@/components/ui/table'
import BookmarkFormDialog from './BookmarkFormDialog.vue'
import DialogTrigger from './ui/dialog/DialogTrigger.vue'

const store = useBookmarksStore()
const { filteredBookmarks, tags, isLoading, error } = storeToRefs(store)

const isDialogOpen = ref(false)
const activeBookmark = ref(null) // Used for both editing and adding

onMounted(() => {
  // By default, management table should show all bookmarks, not just public ones
  store.setPublicOnly(false)
})

function openAddDialog() {
  activeBookmark.value = null
  isDialogOpen.value = true
}

function openEditDialog(bookmark) {
  activeBookmark.value = bookmark
  isDialogOpen.value = true
}

async function handleSubmit(formData) {
  if (!formData.url || !formData.url.trim()) {
    toast.error('URL is required.')
    return
  }

  try {
    if (activeBookmark.value && activeBookmark.value.id) {
      await store.updateBookmark(activeBookmark.value.id, formData)
      toast.success('Bookmark updated successfully.')
    } else {
      await store.addBookmark(formData)
      toast.success('Bookmark added successfully.')
    }
    isDialogOpen.value = false
  } catch (e) {
    toast.error(e.message)
  }
}

async function handleDeleteBookmark(bookmarkId) {
  if (!window.confirm('Are you sure you want to delete this bookmark? This cannot be undone.')) {
    return
  }
  try {
    await store.deleteBookmark(bookmarkId)
    toast.success('Bookmark deleted successfully.')
  } catch (e) {
    toast.error(e.message)
  }
}

// Helper to get tag names from IDs
const getTagById = (id) => tags.value.find((t) => t.id === id)
</script>

<template>
  <div class="p-4">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-2xl font-bold">Manage Bookmarks</h2>
      <Button @click="openAddDialog">Add New Bookmark</Button>
    </div>

    <div v-if="isLoading" class="text-center text-muted-foreground py-8">
      <p>Loading bookmarks...</p>
    </div>
    <div v-else-if="error" class="text-center text-destructive py-8">
      <p>Error loading bookmarks: {{ error }}</p>
    </div>

    <div v-else class="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>URL</TableHead>
            <TableHead>Public</TableHead>
            <TableHead>Tags</TableHead>
            <TableHead class="text-right pr-6">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-if="filteredBookmarks.length > 0">
            <TableRow v-for="bookmark in filteredBookmarks" :key="bookmark.id">
              <TableCell class="font-medium max-w-xs truncate">{{ bookmark.title }}</TableCell>
              <TableCell class="max-w-xs truncate">
                <a :href="bookmark.url" target="_blank" class="text-sm text-muted-foreground hover:text-primary">
                  {{ bookmark.url }}
                </a>
              </TableCell>
              <TableCell>{{ bookmark.isPublic ? 'Yes' : 'No' }}</TableCell>
              <TableCell class="max-w-sm">
                <div class="flex flex-wrap gap-1">
                  <span
                    v-for="tagId in bookmark.tags"
                    :key="tagId"
                    class="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10"
                  >
                    {{ getTagById(tagId)?.name || '' }}
                  </span>
                </div>
              </TableCell>
              <TableCell class="text-right pr-6">
                <div class="flex justify-end gap-2">
                  <Button variant="outline" size="sm" @click="openEditDialog(bookmark)">Edit</Button>
                  <Button variant="destructive" size="sm" @click="handleDeleteBookmark(bookmark.id)">Delete</Button>
                </div>
              </TableCell>
            </TableRow>
          </template>
          <TableEmpty v-else :colspan="5">
            <p class="text-lg">No bookmarks found.</p>
            <p class="text-sm text-muted-foreground">Click "Add New Bookmark" to create your first one.</p>
          </TableEmpty>
        </TableBody>
      </Table>
    </div>

    <BookmarkFormDialog v-model:open="isDialogOpen" :bookmark="activeBookmark" :tags="tags" @submit="handleSubmit" />
  </div>
</template>
