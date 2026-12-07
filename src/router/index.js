import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '@/views/LoginView.vue'
import RegisterView from '@/views/RegisterView.vue'
import DashboardView from '@/views/DashboardView.vue'
import McpView from '@/views/McpView.vue'
import ScrapingView from '@/views/ScrapingView.vue'
import OverviewView from '@/views/OverviewView.vue'
import CampaignsView from '@/views/CampaignsView.vue'
import AnalyticsView from '@/views/AnalyticsView.vue'
import SettingsView from '@/views/SettingsView.vue'
import { isAuthenticated, setUnauthorizedHandler } from '@/services/appSetting'

const routes = [
  {
    path: '/',
    redirect: () => (isAuthenticated() ? '/dashboard/mcp' : '/login'),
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
    component: DashboardView,
    redirect: '/dashboard/mcp',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'mcp',
        name: 'Mcp',
        component: McpView,
        meta: {
          requiresAuth: true,
          title: 'MCP — AdPilot',
          pageTitle: 'MCP',
          pageSubtitle: 'Model Context Protocol endpoint and client setup',
        },
      },
      {
        path: 'scraping',
        name: 'Scraping',
        component: ScrapingView,
        meta: {
          requiresAuth: true,
          title: 'Scraping — AdPilot',
          pageTitle: 'Scraping',
          pageSubtitle: 'Track keywords, run domain SERP scraping, and monitor rankings',
        },
      },
      {
        path: 'overview',
        name: 'Overview',
        component: OverviewView,
        meta: {
          requiresAuth: true,
          title: 'Overview — AdPilot',
          pageTitle: 'Overview',
          pageSubtitle: 'Workspace summary and performance metrics',
        },
      },
      {
        path: 'campaigns',
        name: 'Campaigns',
        component: CampaignsView,
        meta: {
          requiresAuth: true,
          title: 'Campaigns — AdPilot',
          pageTitle: 'Campaigns',
          pageSubtitle: 'Manage and monitor your ad campaigns',
        },
      },
      {
        path: 'analytics',
        name: 'Analytics',
        component: AnalyticsView,
        meta: {
          requiresAuth: true,
          title: 'Analytics — AdPilot',
          pageTitle: 'Analytics',
          pageSubtitle: 'Spend, CTR, and ROAS reporting',
        },
      },
      {
        path: 'settings',
        name: 'Settings',
        component: SettingsView,
        meta: {
          requiresAuth: true,
          title: 'Settings — AdPilot',
          pageTitle: 'Settings',
          pageSubtitle: 'Account profile and unique workspace URL',
        },
      },
    ],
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
    return { name: 'Mcp' }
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
