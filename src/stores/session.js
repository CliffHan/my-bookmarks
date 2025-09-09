import { defineStore } from 'pinia'
import { authClient } from '@/lib/auth-client'
import { computed } from 'vue'

export const useSessionStore = defineStore('session', () => {
  const sessionHook = authClient.useSession()
  // TODO: remove debug codes later
  console.log('useSessionStore(), sessionHook', sessionHook)
  window.sessionHook = sessionHook

  const session = computed(() => sessionHook.value?.data?.session)
  const user = computed(() => sessionHook.value?.data?.user)
  const allowAnonymous = !!window.__APP_CONFIG__?.allowAnonymous
  const allowSignUp = !!window.__APP_CONFIG__?.allowSignUp
  const refetch = async () => sessionHook.value?.refetch()

  return { session, user, allowAnonymous, allowSignUp, refetch }
})
