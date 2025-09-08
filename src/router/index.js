import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { authClient } from '@/lib/auth-client'

// TODO: need forgot-password?
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { requiresAuth: true },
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
    {
      path: '/management',
      name: 'management',
      component: () => import('../views/ManagementView.vue'),
      meta: { requiresAuth: true },
    },
  ],
})

// navigation guard
router.beforeEach(async (to, _from, next) => {
  const { data } = await authClient.getSession()
  console.log('router.beforeEach(), data', data)

  window.authClient = authClient // TODO: for debug only, remove later
  const user = data?.user
  const session = data?.session
  const allowAnonymous = !!window.__APP_CONFIG__?.allowAnonymous
  const allowSignUp = !!window.__APP_CONFIG__?.allowSignUp
  const isAuthenticated = !!user

  // TODO: debug for now, remove later
  console.log('router.beforeEach(), session', session)
  console.log('router.beforeEach(), user', user)
  console.log('router.beforeEach(), allowAnonymous', allowAnonymous)
  console.log('router.beforeEach(), allowSignUp', allowSignUp)
  console.log('router.beforeEach(), isAuthenticated', isAuthenticated)
  console.log('router.beforeEach(), to', to)

  if (to.name === 'sign-in' && isAuthenticated) {
    next({ name: 'home' })
    return
  }

  if (to.name === 'sign-up') {
    if (isAuthenticated) {
      next({ name: 'home' })
      return
    }
    if (!allowSignUp) {
      next({ name: 'sign-in' })
      return
    }
  }

  if (to.name === 'home') {
    if (isAuthenticated || allowAnonymous) {
      next()
      return
    }
  }

  if (to.meta.requiresAuth && !isAuthenticated) {
    next({ name: 'sign-in' })
    return
  }

  next()
})

export default router
