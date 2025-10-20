<script setup>
import AppLayout from '@/components/AppLayout.vue'
import BookmarkList from '@/components/BookmarkList.vue'
import TagList from '@/components/TagList.vue'
</script>

<template>
  <AppLayout>
    <template #sidebar-inset-content><BookmarkList /></template>
    <template #sidebar-menu-content><TagList /></template>
  </AppLayout>
</template>
