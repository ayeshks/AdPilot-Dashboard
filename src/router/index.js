import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '@/views/LoginView.vue'
import RegisterView from '@/views/RegisterView.vue'
import DashboardView from '@/views/DashboardView.vue'
import { isAuthenticated, setUnauthorizedHandler } from '@/services/appSetting'

const routes = [
  {
    path: '/',
    redirect: () => (isAuthenticated() ? '/dashboard' : '/login'),
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { guestOnly: true, title: 'Sign In — AdPilot' },
  },
  {
    path: '/register',
    name: 'Register',
    component: RegisterView,
    meta: { guestOnly: true, title: 'Create Account — AdPilot' },
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: DashboardView,
    meta: { requiresAuth: true, title: 'Dashboard — AdPilot' },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/login',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  if (to.meta?.title) {
    document.title = to.meta.title
  }

  const authed = isAuthenticated()

  if (to.meta?.requiresAuth && !authed) {
    return { name: 'Login', query: { redirect: to.fullPath } }
  }

  if (to.meta?.guestOnly && authed) {
    return { name: 'Dashboard' }
  }

  return true
})

setUnauthorizedHandler(() => {
  if (router.currentRoute.value.name !== 'Login') {
    router.push({
      name: 'Login',
      query: { redirect: router.currentRoute.value.fullPath },
    })
  }
})

export default router
