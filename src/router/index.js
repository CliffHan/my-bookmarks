import { createRouter, createWebHistory } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { authClient } from '@/lib/auth-client'

// Import views
import HomeView from '../views/HomeView.vue'
import LoadingView from '../views/LoadingView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/loading',
      name: 'loading',
      component: LoadingView,
    },
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { requiresAuth: true, title: 'Home' },
    },
    {
      path: '/management',
      name: 'management',
      component: () => import('../views/ManagementView.vue'),
      meta: { requiresAuth: true, title: 'Management' },
    },
    {
      path: '/sign-in',
      name: 'sign-in',
      component: () => import('../views/SignInView.vue'),
    },
    {
      path: '/sign-up',
      name: 'sign-up',
      component: () => import('../views/SignUpView.vue'),
    },
  ],
})

// New combined navigation guard
router.beforeEach(async (to, from, next) => {
  const appStore = useAppStore()

  if (!appStore.isInitialized) {
    if (to.name === 'loading') {
      return next()
    }
    return next({
      name: 'loading',
      query: { redirect: to.fullPath },
      replace: true,
    })
  }

  const { data } = await authClient.getSession()
  const user = data?.user
  const isAuthenticated = !!user

  // Use the config from the store now
  const allowAnonymous = !!appStore.config?.allowAnonymous
  const allowSignUp = !!appStore.config?.allowSignUp

  if (to.name === 'sign-in' && isAuthenticated) {
    return next({ name: 'home' })
  }

  if (to.name === 'sign-up') {
    if (isAuthenticated) {
      return next({ name: 'home' })
    }
    if (!allowSignUp) {
      return next({ name: 'sign-in' })
    }
  }

  if (to.name === 'home') {
    if (isAuthenticated || allowAnonymous) {
      return next()
    }
  }

  if (to.meta.requiresAuth && !isAuthenticated) {
    return next({ name: 'sign-in' })
  }

  return next()
})

export default router
