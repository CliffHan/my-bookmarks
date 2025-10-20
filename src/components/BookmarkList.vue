<script setup>
import { useBookmarksStore } from '@/stores/bookmarks.js'
import { storeToRefs } from 'pinia'
import BookmarkCard from './BookmarkCard.vue'
import { onMounted } from 'vue';

const props = defineProps({
  publicOnly: {
    type: Boolean,
    default: false,
  },
});

const store = useBookmarksStore()
const { filteredBookmarks } = storeToRefs(store)
onMounted(() => {
  store.setPublicOnly(props.publicOnly);
});
</script>

<template>
  <div class="p-4">
    <div v-if="filteredBookmarks.length > 0" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      <BookmarkCard v-for="bookmark in filteredBookmarks" :key="bookmark.id" :bookmark="bookmark" />
    </div>
    <div v-else class="text-center text-muted-foreground mt-8">
      <p>No bookmarks found for the selected tag.</p>
    </div>
  </div>
</template>
