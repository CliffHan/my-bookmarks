import { defineStore } from 'pinia'
import { ref, computed, watch, watchEffect } from 'vue'
import { useBookmarksStore } from '@/stores/bookmarks.js'
import ky from 'ky'
import { authClient } from '@/lib/auth-client'

async function fetchConfig() {
  try {
    return await ky('/api/config').json()
  } catch (error) {
    console.error('fetchConfig(), failed to fetch: ', error)
  }
  return {}
}

export const useAppStore = defineStore('app', () => {
  // --- State ---
  const isInitialized = ref(false)
  const config = ref({})
  const sessionHook = authClient.useSession()
  const user = computed(() => sessionHook.value?.data?.user)
  const session = computed(() => sessionHook.value?.data?.session)
  const isAuthenticated = computed(() => !!user.value)
  const allowAnonymous = computed(() => !!config.value?.allowAnonymous)
  const allowSignUp = computed(() => !!config.value?.allowSignUp)

  // --- Actions & Private Helpers ---
  const refetchSession = async () => sessionHook.value?.refetch()

  const escalatePrivilegeInternal = async () => {
    try {
      console.log('Attempting to escalate privilege automatically...')
      await ky.post('/api/escalate-privilege')
      await refetchSession()
      console.log('Privilege escalated and session refetched.')
    } catch (error) {
      console.error('Auto-escalate privilege failed:', error)
    }
  }

  // This effect runs whenever user.value changes
  watchEffect(() => {
    // If user exists and has the escalatable flag, run the action.
    // The flag will become false after a successful refetch, preventing re-runs.
    if (user.value?.privilegeEscalatable) {
      escalatePrivilegeInternal()
    }
  })

  watch(
    [isAuthenticated, isInitialized],
    ([isAuthed, isInited]) => {
      // Ensure app is initialized before fetching data
      if (!isInited) {
        return
      }
      // Auth state changed, refetch bookmarks
      const bookmarksStore = useBookmarksStore()
      console.log(`Auth state changed: ${isAuthed}. refetch bookmarks.`)
      bookmarksStore.fetchData()
    },
    // {
    //   immediate: true, // Crucial: run immediately on store creation
    // }
  )

  let initializationPromise = null
  const initialize = () => {
    if (initializationPromise) {
      return initializationPromise
    }
    initializationPromise = (async () => {
      console.log('App initialization started...')
      config.value = await fetchConfig()
      console.log('Config loaded into app store:', config.value)
      await authClient.getSession()
      isInitialized.value = true
      console.log('App initialized successfully!')
    })()
    return initializationPromise
  }

  // --- Exports ---
  return {
    isInitialized,
    config,
    user,
    session,
    isAuthenticated,
    allowAnonymous,
    allowSignUp,
    initialize,
    refetchSession,
  }
})
