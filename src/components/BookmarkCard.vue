<script setup>
import { computed } from 'vue'
import { useBookmarksStore } from '@/stores/bookmarks.js'
import { storeToRefs } from 'pinia'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

const props = defineProps({
  bookmark: {
    type: Object,
    required: true,
  },
})

const store = useBookmarksStore()
const { tags } = storeToRefs(store)

const bookmarkTags = computed(() => {
  return props.bookmark.tags.map((tagId) => tags.value.find((t) => t.id === tagId)).filter(Boolean) // Filter out any undefined tags if IDs are stale
})
</script>

<template>
  <Card>
    <CardHeader>
      <CardTitle class="text-lg">
        <a :href="bookmark.url" target="_blank" rel="noopener noreferrer" class="hover:underline">
          {{ bookmark.title }}
        </a>
      </CardTitle>
      <CardDescription class="pt-2">{{ bookmark.description }}</CardDescription>
    </CardHeader>
    <CardContent>
      <p class="text-sm text-muted-foreground truncate">
        <a :href="bookmark.url" target="_blank" rel="noopener noreferrer" class="hover:underline">
          {{ bookmark.url }}
        </a>
      </p>
    </CardContent>
    <CardFooter v-if="bookmarkTags.length > 0">
      <div class="flex flex-wrap gap-2">
        <span
          v-for="tag in bookmarkTags"
          :key="tag.id"
          class="text-xs bg-secondary text-secondary-foreground rounded-full px-2 py-0.5"
        >
          {{ tag.name }}
        </span>
      </div>
    </CardFooter>
  </Card>
</template>
