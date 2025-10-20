<script setup>
import { onMounted, ref } from 'vue'
import AppLayout from '@/components/AppLayout.vue'
import { SidebarMenu, SidebarGroup, SidebarGroupLabel } from '@/components/ui/sidebar'
import BookmarkManagementTable from '@/components/BookmarkManagementTable.vue'
import TagManagementTable from '@/components/TagManagementTable.vue'
import { useBookmarksStore } from '@/stores/bookmarks.js'
import ListItem from '@/components/ListItem.vue'
import { storeToRefs } from 'pinia'

const store = useBookmarksStore()
const { tags, selectedTagId } = storeToRefs(store)
const { tagAll } = store
const manageBookmarks = ref(true)

function onClick(tag, manageTags = false) {
  console.log('onClick():', tag, manageTags, manageBookmarks)
  if (manageTags) {
    if (manageBookmarks.value) {
      manageBookmarks.value = false
    }
    return
  }
  store.selectTag(tag.id)
  if (!manageBookmarks.value) {
    console.log('onClick(): set manageBookmarks=true')
    manageBookmarks.value = true
  }
}

function isActive(tag) {
  return manageBookmarks.value && selectedTagId.value === tag.id
}

onMounted(() => {
  store.setPublicOnly(false);
  store.selectTag(store.tagAll.id)
})

</script>

<template>
  <AppLayout>
    <template #sidebar-menu-content>
      <SidebarGroup>
        <SidebarGroupLabel>Manage Bookmarks</SidebarGroupLabel>
        <SidebarMenu>
          <ListItem name="All Bookmarks" :active="isActive(tagAll)" @click="onClick(tagAll)" fallback="AB" />
        </SidebarMenu>
        <SidebarMenu>
          <ListItem v-for="tag in tags" :key="tag.id" :name="tag.name" :active="isActive(tag)" @click="onClick(tag)" />
        </SidebarMenu>
      </SidebarGroup>
      <SidebarGroup>
        <SidebarGroupLabel>Manage Tags</SidebarGroupLabel>
        <SidebarMenu>
          <ListItem name="All Tags" :active="!manageBookmarks" @click="onClick(null, true)" fallback="AT" />
        </SidebarMenu>
      </SidebarGroup>
    </template>
    <template #sidebar-inset-content>
      <BookmarkManagementTable v-if="manageBookmarks" />
      <TagManagementTable v-else />
    </template>
  </AppLayout>
</template>
