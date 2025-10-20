<script setup lang="ts">
import { useBookmarksStore } from '@/stores/bookmarks.js'
import { storeToRefs } from 'pinia'
import { SidebarMenu } from '@/components/ui/sidebar'
import ListItem from './ListItem.vue'

const store = useBookmarksStore()
const { tags, selectedTagId } = storeToRefs(store)
const { tagAll } = store

const emit = defineEmits(['click'])

function onClick(tag) {
  store.selectTag(tag.id)
  // Re-emit the event for the parent component
  emit('click', tag)
}

function isActive(tag) {
  return selectedTagId.value === tag.id
}
</script>

<template>
  <SidebarMenu>
    <ListItem name="All Bookmarks" :active="isActive(tagAll)" @click="onClick(tagAll)" fallback="AB"/>
  </SidebarMenu>
  <SidebarMenu>
    <ListItem v-for="tag in tags" :key="tag.id" :name="tag.name" :active="isActive(tag)" @click="onClick(tag)" />
  </SidebarMenu>
</template>
