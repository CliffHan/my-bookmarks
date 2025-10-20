<script setup>
import { ref, computed, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'

const props = defineProps({
  bookmark: {
    type: Object,
    default: null,
  },
  tags: {
    type: Array,
    required: true,
  },
  open: {
    type: Boolean,
    required: true,
  },
})

const emit = defineEmits(['update:open', 'submit'])

const getInitialData = () => ({
  url: '',
  title: '',
  description: '',
  isPublic: false,
  tags: [],
  favicon: '',
})

const formData = ref(getInitialData())

const isEditMode = computed(() => !!(props.bookmark && props.bookmark.id))

watch(
  () => props.open,
  (isOpen) => {
    console.log('[Dialog] watch:', {
      bookmark: props.bookmark,
      tags: props.tags,
      open: props.open,
    })

    if (!isOpen) {
      return
    }

    if (isEditMode.value) {
      const bookmark = props.bookmark
      formData.value.url = bookmark.url || ''
      formData.value.title = bookmark.title || ''
      formData.value.description = bookmark.description || ''
      formData.value.isPublic = bookmark.isPublic || false
      formData.value.favicon = bookmark.favicon || ''
      formData.value.tags = Array.isArray(bookmark.tags) ? [...bookmark.tags] : []
      console.log('[Dialog] Initialized in Edit mode. formData.tags:', JSON.stringify(formData.value.tags))
    } else {
      Object.assign(formData.value, getInitialData())
      console.log('[Dialog] Initialized in Add mode. formData.tags:', JSON.stringify(formData.value.tags))
    }
  }
)

function handleTagSelection(checked, tagId) {
  console.log(
    `[Dialog] handleTagSelection START: checked=${checked}, tagId=${tagId}, current tags=${JSON.stringify(
      formData.value.tags
    )}`
  )
  const currentTags = formData.value.tags || []
  if (checked) {
    formData.value.tags = [...currentTags, tagId]
  } else {
    formData.value.tags = currentTags.filter((id) => id !== tagId)
  }
  console.log(`[Dialog] handleTagSelection END: new tags=${JSON.stringify(formData.value.tags)}`)
}

function handleSubmit() {
  console.log('[Dialog] Submitting formData:', JSON.stringify(formData.value, null, 2))
  const submissionData = {
    url: formData.value.url,
    title: formData.value.title,
    description: formData.value.description,
    favicon: formData.value.favicon,
    isPublic: formData.value.isPublic,
    tags: formData.value.tags,
  }
  emit('submit', submissionData)
}

function handleClose() {
  emit('update:open', false)
}
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="sm:max-w-[600px]">
      <DialogHeader>
        <DialogTitle>{{ isEditMode ? 'Edit Bookmark' : 'Add New Bookmark' }}</DialogTitle>
        <DialogDescription>Fill in the details below. Only the URL is required.</DialogDescription>
      </DialogHeader>

      <div class="space-y-4 py-4">
        <div class="space-y-2">
          <Label for="bm-url">URL (Required)</Label>
          <Input id="bm-url" v-model="formData.url" placeholder="https://example.com" />
        </div>
        <div class="space-y-2">
          <Label for="bm-title">Title</Label>
          <Input id="bm-title" v-model="formData.title" placeholder="(Optional) Will be fetched from URL" />
        </div>
        <div class="space-y-2">
          <Label for="bm-description">Description</Label>
          <Input id="bm-description" v-model="formData.description" placeholder="(Optional) Will be fetched from URL" />
        </div>
        <div class="flex items-center space-x-2 pt-2">
          <Checkbox id="bm-isPublic" v-model:checked="formData.isPublic" />
          <Label for="bm-isPublic">Make this bookmark public</Label>
        </div>
        <div class="space-y-2 pt-2">
          <Label>Tags</Label>
          <div v-if="tags.length > 0" class="grid grid-cols-3 gap-x-4 gap-y-2">
            <div v-for="tag in tags" :key="tag.id" class="flex items-center space-x-2">
              <Checkbox
                :id="`tag-${tag.id}`"
                :model-value="formData.tags.includes(tag.id)"
                @update:model-value="(checked) => handleTagSelection(checked, tag.id)"
              />
              <label :for="`tag-${tag.id}`" class="text-sm font-medium leading-none">
                {{ tag.name }}
              </label>
            </div>
          </div>
          <p v-else class="text-sm text-muted-foreground">No tags available. You can add tags later.</p>
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="secondary" @click="handleClose">Cancel</Button>
        <Button type="button" @click="handleSubmit">{{ isEditMode ? 'Save changes' : 'Add Bookmark' }}</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
