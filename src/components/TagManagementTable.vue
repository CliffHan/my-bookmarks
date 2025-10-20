<script setup>
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useBookmarksStore } from '@/stores/bookmarks.js'
import { Button } from '@/components/ui/button'
import { toast } from 'vue-sonner'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableEmpty } from '@/components/ui/table'
import TagFormDialog from './TagFormDialog.vue'

const store = useBookmarksStore()
const { tags, isLoading, error } = storeToRefs(store)

const isDialogOpen = ref(false)
const activeTag = ref(null) // Used for both editing a tag or indicating a new one

function openAddDialog() {
  activeTag.value = null
  isDialogOpen.value = true
}

function openEditDialog(tag) {
  activeTag.value = tag
  isDialogOpen.value = true
}

async function handleSubmit(formData) {
  const name = formData.name.trim()
  if (!name) {
    toast.error('Tag name cannot be empty.')
    return
  }

  try {
    if (activeTag.value) {
      // Edit mode
      await store.updateTag(activeTag.value.id, formData)
      toast.success(`Tag '${name}' updated.`)
    } else {
      // Add mode
      await store.addTag(formData)
      toast.success(`Tag '${name}' added.`)
    }
    isDialogOpen.value = false
  } catch (e) {
    toast.error(e.message)
  }
}

async function handleDeleteTag(tagId) {
  if (!window.confirm('Are you sure you want to delete this tag? This cannot be undone.')) {
    return
  }
  try {
    await store.deleteTag(tagId)
    toast.success('Tag deleted successfully.')
  } catch (e) {
    toast.error(e.message)
  }
}
</script>

<template>
  <div class="p-4">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-2xl font-bold">Manage Tags</h2>
      <Button @click="openAddDialog">Add New Tag</Button>
    </div>

    <div v-if="isLoading" class="text-center py-8 text-muted-foreground">
      <p>Loading tags...</p>
    </div>
    <div v-else-if="error" class="text-center text-destructive py-8">
      <p>Error loading tags: {{ error }}</p>
    </div>

    <div v-else class="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead class="pl-6">Tag Name</TableHead>
            <TableHead class="text-right pr-6">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-if="tags.length > 0">
            <TableRow v-for="tag in tags" :key="tag.id">
              <TableCell class="pl-6 font-medium">{{ tag.name }}</TableCell>
              <TableCell class="text-right pr-6">
                <div class="flex justify-end gap-2">
                  <Button variant="outline" size="sm" @click="openEditDialog(tag)">Edit</Button>
                  <Button variant="destructive" size="sm" @click="handleDeleteTag(tag.id)">Delete</Button>
                </div>
              </TableCell>
            </TableRow>
          </template>
          <TableEmpty v-else>
            <div class="text-center">
              <p class="text-lg">No tags found.</p>
              <p class="text-sm text-muted-foreground">Click "Add New Tag" to create your first one.</p>
            </div>
          </TableEmpty>
        </TableBody>
      </Table>
    </div>

    <TagFormDialog v-model:open="isDialogOpen" :tag="activeTag" @submit="handleSubmit" />
  </div>
</template>
