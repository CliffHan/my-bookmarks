<script setup>
import { RouterLink, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { authClient } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu'
import { useSessionStore } from '@/stores/session'
import { storeToRefs } from 'pinia'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

const router = useRouter()
const store = useSessionStore()
const allowSignUp = store.allowSignUp
const { user } = storeToRefs(store)

async function handleSignOut() {
  await authClient.signOut()
  toast.success('Logged out successfully')
  router.push({ name: 'sign-in' })
}

async function escalatePrivilege() {
  try {
    const response = await fetch('/api/escalate-privilege', { method: 'POST' })
    if (response.ok) {
      toast.success('Privilege escalated to admin successfully')
      // refresh user session
      await store.refetch()
    } else {
      const errorText = await response.text()
      toast.error(`Failed to escalate privilege: ${errorText || response.statusText}`)
    }
  } catch (error) {
    console.error('Error escalating privilege:', error)
    toast.error(error.message || 'An error occurred while escalating privilege')
  }
}
</script>

<template>
  <NavigationMenu class="w-full max-w-full justify-between py-2 border-b mb-4">
    <NavigationMenuList>
      <NavigationMenuItem>
        <RouterLink :to="{ name: 'home' }">
          <NavigationMenuLink :class="navigationMenuTriggerStyle()"> My Bookmarks </NavigationMenuLink>
        </RouterLink>
      </NavigationMenuItem>
    </NavigationMenuList>

    <NavigationMenuList>
      <!-- User Avatar Dropdown -->
      <NavigationMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="ghost" class="relative h-8 w-8 rounded-full">
              <Avatar class="h-8 w-8">
                <!-- Display first letter of name if logged in, else '?' -->
                <AvatarFallback>{{ user?.name?.charAt(0).toUpperCase() || '?' }}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent class="w-56" align="end">
            <!-- Logged In User Menu -->
            <template v-if="user">
              <DropdownMenuLabel class="font-normal">
                <div class="flex flex-col space-y-1">
                  <p class="text-sm font-medium leading-none">{{ user.name }}</p>
                  <p class="text-xs leading-none text-muted-foreground">{{ user.email }}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem as-child>
                <RouterLink :to="{ name: 'management' }"> Management </RouterLink>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <!-- TODO: move escalate privilege operation to script setup? -->
              <DropdownMenuItem v-if="user && user.privilegeEscalatable" @click="escalatePrivilege">
                Escalate Privilege
              </DropdownMenuItem>
              <DropdownMenuItem @click="handleSignOut"> Logout </DropdownMenuItem>
            </template>
            <!-- Anonymous User Menu -->
            <template v-else>
              <DropdownMenuLabel class="font-normal">
                <div class="flex flex-col space-y-1">
                  <p class="text-sm font-medium leading-none">Anonymous User</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem as-child>
                <RouterLink :to="{ name: 'sign-in' }"> Sign In </RouterLink>
              </DropdownMenuItem>
              <DropdownMenuItem as-child v-if="allowSignUp">
                <RouterLink :to="{ name: 'sign-up' }"> Sign Up </RouterLink>
              </DropdownMenuItem>
            </template>
          </DropdownMenuContent>
        </DropdownMenu>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
</template>
