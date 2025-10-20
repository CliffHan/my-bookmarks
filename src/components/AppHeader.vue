<script setup>
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'vue-sonner'
import { authClient } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { storeToRefs } from 'pinia'
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from './ui/separator'
import { useAppStore } from '@/stores/app'

const router = useRouter()
const route = useRoute()
const store = useAppStore()
const { user } = storeToRefs(store)

async function handleSignOut() {
  await authClient.signOut()
  toast.success('Logged out successfully')
  router.push({ name: 'sign-in' })
}
</script>

<template>
  <header class="flex h-14 items-center gap-4 border-b px-4">
    <SidebarTrigger />
    <Separator orientation="vertical" class="h-4" />
    <div class="w-full flex-1">
      <span class="font-semibold">{{ route.meta.title }}</span>
    </div>
    <DropdownMenu>
      <DropdownMenuTrigger as-child>
        <Button variant="secondary" size="icon" class="rounded-full">
          <Avatar class="h-8 w-8">
            <AvatarFallback>{{ user?.name?.charAt(0).toUpperCase() || '?' }}</AvatarFallback>
          </Avatar>
          <span class="sr-only">Toggle user menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <template v-if="user">
          <DropdownMenuLabel>{{ user.name }}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem as-child v-if="route.name !== 'home'">
            <RouterLink :to="{ name: 'home' }"> Home </RouterLink>
          </DropdownMenuItem>
          <DropdownMenuItem as-child v-if="route.name !== 'management'">
            <RouterLink :to="{ name: 'management' }"> Management </RouterLink>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem @click="handleSignOut"> Logout </DropdownMenuItem>
        </template>
        <template v-else>
          <DropdownMenuItem as-child>
            <RouterLink :to="{ name: 'sign-in' }"> Sign In </RouterLink>
          </DropdownMenuItem>
          <DropdownMenuItem as-child v-if="store.allowSignUp">
            <RouterLink :to="{ name: 'sign-up' }"> Sign Up </RouterLink>
          </DropdownMenuItem>
        </template>
      </DropdownMenuContent>
    </DropdownMenu>
  </header>
</template>
