// TODO: not in using for now
import { defineStore } from 'pinia'
import { authClient } from '@/lib/auth-client'
import { computed } from 'vue'

export const useSessionStore = defineStore('session', () => {
  const sessionHook = authClient.useSession()
  console.log('useSessionStore(), sessionHook', sessionHook)
  const session = computed(() => sessionHook.value?.data?.session)
  const user = computed(() => sessionHook.value?.data?.user)
  const allowAnonymous = !!window.__APP_CONFIG__?.allowAnonymous
  const allowSignUp = !!window.__APP_CONFIG__?.allowSignUp

  return { session, user, allowAnonymous, allowSignUp }
})
