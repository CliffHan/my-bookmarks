<script setup>
import { RouterLink } from 'vue-router'
import { Sidebar, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarContent } from '@/components/ui/sidebar'
import { Home, Settings, LayoutDashboard } from 'lucide-vue-next' // Assuming these icons are available
</script>

<template>
  <Sidebar collapsible="icon">
    <SidebarHeader class="flex flex-col justify-center h-14 border-b">
      <SidebarMenu>
        <SidebarMenuButton>
          <RouterLink :to="{ name: 'home' }">
            <div class="flex items-center gap-4">
              <Home class="w-4 h-4" />
              <span class="whitespace-nowrap font-bold text-base">My Bookmarks</span>
            </div>
          </RouterLink>
        </SidebarMenuButton>
      </SidebarMenu>
    </SidebarHeader>
    <SidebarContent>
      <slot name="sidebar-menu-content" />
    </SidebarContent>
  </Sidebar>
</template>
