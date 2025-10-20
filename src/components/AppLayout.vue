<script setup>
import AppSidebar from './AppSidebar.vue'
import AppHeader from './AppHeader.vue'
import { SidebarProvider, SidebarInset } from './ui/sidebar'
</script>

<template>
  <SidebarProvider>
    <AppSidebar>
      <template #sidebar-menu-content>
        <slot name="sidebar-menu-content" />
      </template>
    </AppSidebar>
    <SidebarInset>
      <AppHeader />
      <slot name="sidebar-inset-content" />
    </SidebarInset>
  </SidebarProvider>
</template>