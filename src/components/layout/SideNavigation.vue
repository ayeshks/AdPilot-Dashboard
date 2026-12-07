<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const props = defineProps({
  collapsed: {
    type: Boolean,
    default: false,
  },
  mobileOpen: {
    type: Boolean,
    default: false,
  },
  user: {
    type: Object,
    default: null,
  },
  isLoggingOut: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['toggle-collapse', 'close-mobile', 'logout'])

const route = useRoute()

const navItems = [
  {
    name: 'Mcp',
    label: 'MCP',
    to: '/dashboard/mcp',
    badge: 'Live',
    icon: 'mcp',
  },
  {
    name: 'Scraping',
    label: 'Scraping',
    to: '/dashboard/scraping',
    icon: 'scraping',
  },
  {
    name: 'Overview',
    label: 'Overview',
    to: '/dashboard/overview',
    icon: 'overview',
  },
  {
    name: 'Campaigns',
    label: 'Campaigns',
    to: '/dashboard/campaigns',
    icon: 'campaigns',
  },
  {
    name: 'Analytics',
    label: 'Analytics',
    to: '/dashboard/analytics',
    icon: 'analytics',
  },
  {
    name: 'Settings',
    label: 'Settings',
    to: '/dashboard/settings',
    icon: 'settings',
  },
]

const userInitials = computed(() => {
  const source = props.user?.name || props.user?.email || 'AP'
  return source
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
})

function isActive(item) {
  return route.name === item.name || route.path === item.to
}
</script>

<template>
  <!-- Mobile Backdrop -->
  <Transition
    enter-active-class="transition-opacity duration-200"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition-opacity duration-200"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="mobileOpen"
      class="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
      @click="emit('close-mobile')"
    />
  </Transition>

  <!-- Left Sidebar -->
  <aside
    class="fixed inset-y-0 left-0 z-50 flex h-full shrink-0 flex-col border-r border-slate-800/80 bg-slate-950 text-slate-200 transition-all duration-200 lg:static lg:translate-x-0"
    :class="[
      collapsed ? 'lg:w-20' : 'lg:w-64',
      mobileOpen ? 'w-64 translate-x-0' : 'w-64 -translate-x-full',
    ]"
  >
    <!-- Brand Header -->
    <div
      class="flex h-16 shrink-0 items-center border-b border-slate-800/80 px-4"
      :class="collapsed ? 'lg:justify-center lg:px-2' : 'justify-between'"
    >
      <RouterLink
        to="/dashboard/mcp"
        class="flex items-center gap-3 overflow-hidden"
        @click="emit('close-mobile')"
      >
        <div
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-white shadow-md shadow-indigo-500/25"
        >
          <svg
            class="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </div>
        <div v-if="!collapsed" class="min-w-0">
          <p class="truncate text-base font-bold tracking-tight text-white">AdPilot</p>
          <p class="truncate text-[11px] text-slate-400">Workspace</p>
        </div>
      </RouterLink>

      <!-- Desktop Collapse Button -->
      <button
        v-if="!collapsed"
        type="button"
        title="Collapse sidebar"
        class="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white lg:inline-flex"
        @click="emit('toggle-collapse')"
      >
        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>

      <!-- Mobile Close Button -->
      <button
        type="button"
        aria-label="Close navigation"
        class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
        @click="emit('close-mobile')"
      >
        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>

    <!-- Expand Button When Collapsed -->
    <div v-if="collapsed" class="hidden justify-center pt-3 lg:flex">
      <button
        type="button"
        title="Expand sidebar"
        class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white"
        @click="emit('toggle-collapse')"
      >
        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>
    </div>

    <!-- Navigation Links (MCP First) -->
    <nav class="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Sidebar Navigation">
      <p
        v-if="!collapsed"
        class="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase"
      >
        Navigation
      </p>

      <RouterLink
        v-for="item in navItems"
        :key="item.name"
        :to="item.to"
        :title="collapsed ? item.label : undefined"
        class="group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition"
        :class="[
          collapsed ? 'lg:justify-center lg:px-0' : '',
          isActive(item)
            ? 'border border-indigo-400/25 bg-indigo-500/15 text-white shadow-xs'
            : 'border border-transparent text-slate-400 hover:bg-white/[0.06] hover:text-white',
        ]"
        @click="emit('close-mobile')"
      >
        <!-- Active Indicator Pill -->
        <span
          v-if="isActive(item)"
          class="absolute top-2 bottom-2 left-0 w-1 rounded-r-full bg-gradient-to-b from-indigo-400 to-cyan-400"
        />

        <!-- MCP Icon -->
        <svg
          v-if="item.icon === 'mcp'"
          class="h-5 w-5 shrink-0 transition"
          :class="isActive(item) ? 'text-cyan-300' : 'text-slate-400 group-hover:text-slate-200'"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <rect x="9" y="9" width="6" height="6" />
          <path d="M9 1v3" />
          <path d="M15 1v3" />
          <path d="M9 20v3" />
          <path d="M15 20v3" />
          <path d="M20 9h3" />
          <path d="M20 14h3" />
          <path d="M1 9h3" />
          <path d="M1 14h3" />
        </svg>

        <!-- Scraping Icon -->
        <svg
          v-else-if="item.icon === 'scraping'"
          class="h-5 w-5 shrink-0 transition"
          :class="isActive(item) ? 'text-cyan-300' : 'text-slate-400 group-hover:text-slate-200'"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
          <path d="M11 8v6" />
          <path d="M8 11h6" />
        </svg>

        <!-- Overview Icon -->
        <svg
          v-else-if="item.icon === 'overview'"
          class="h-5 w-5 shrink-0 transition"
          :class="isActive(item) ? 'text-cyan-300' : 'text-slate-400 group-hover:text-slate-200'"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>

        <!-- Campaigns Icon -->
        <svg
          v-else-if="item.icon === 'campaigns'"
          class="h-5 w-5 shrink-0 transition"
          :class="isActive(item) ? 'text-cyan-300' : 'text-slate-400 group-hover:text-slate-200'"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="m3 11 18-5v12L3 14v-3z" />
          <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
        </svg>

        <!-- Analytics Icon -->
        <svg
          v-else-if="item.icon === 'analytics'"
          class="h-5 w-5 shrink-0 transition"
          :class="isActive(item) ? 'text-cyan-300' : 'text-slate-400 group-hover:text-slate-200'"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M3 3v18h18" />
          <path d="m19 9-5 5-4-4-3 3" />
        </svg>

        <!-- Settings Icon -->
        <svg
          v-else
          class="h-5 w-5 shrink-0 transition"
          :class="isActive(item) ? 'text-cyan-300' : 'text-slate-400 group-hover:text-slate-200'"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>

        <span v-if="!collapsed" class="flex-1 truncate">{{ item.label }}</span>

        <span
          v-if="!collapsed && item.badge"
          class="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300"
        >
          {{ item.badge }}
        </span>
      </RouterLink>
    </nav>

    <!-- User Footer -->
    <div class="shrink-0 border-t border-slate-800/80 p-3">
      <div
        class="flex items-center gap-3 rounded-xl bg-white/[0.04] p-2.5"
        :class="collapsed ? 'lg:justify-center lg:p-2' : ''"
      >
        <div
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-blue-600 text-xs font-bold text-white"
        >
          {{ userInitials }}
        </div>
        <div v-if="!collapsed" class="min-w-0 flex-1">
          <p class="truncate text-sm font-semibold text-white">
            {{ user?.name || 'AdPilot User' }}
          </p>
          <p class="truncate text-xs text-slate-400">
            {{ user?.email || 'Authenticated' }}
          </p>
        </div>
      </div>

      <button
        type="button"
        :disabled="isLoggingOut"
        :title="collapsed ? 'Sign out' : undefined"
        class="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-white disabled:opacity-60"
        @click="emit('logout')"
      >
        <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
        <span v-if="!collapsed">{{ isLoggingOut ? 'Signing out...' : 'Sign out' }}</span>
      </button>
    </div>
  </aside>
</template>
