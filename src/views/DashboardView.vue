<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { authApi, getStoredUser } from '@/services/appSetting'

const router = useRouter()
const isLoggingOut = ref(false)
const user = computed(() => getStoredUser())

async function handleLogout() {
  isLoggingOut.value = true
  try {
    await authApi.logout()
  } finally {
    isLoggingOut.value = false
    router.push({ name: 'Login' })
  }
}
</script>

<template>
  <div class="min-h-screen bg-slate-50">
    <header class="border-b border-slate-200 bg-white">
      <div class="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div class="flex items-center gap-3">
          <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white">
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <span class="text-lg font-bold tracking-tight text-slate-900">AdPilot Dashboard</span>
        </div>

        <div class="flex items-center gap-4">
          <span v-if="user?.name || user?.email" class="text-sm text-slate-600">
            {{ user?.name ? `${user.name} (${user.email})` : user.email }}
          </span>
          <button
            type="button"
            :disabled="isLoggingOut"
            class="cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
            @click="handleLogout"
          >
            {{ isLoggingOut ? 'Signing out...' : 'Sign out' }}
          </button>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-6xl px-6 py-12">
      <div class="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 class="text-2xl font-bold text-slate-900">
          Welcome to AdPilot{{ user?.name ? `, ${user.name}` : '' }}
        </h1>
        <p class="mt-2 text-sm text-slate-500">
          Your JWT token is stored in cookies and automatically attached to API requests.
        </p>

        <dl v-if="user" class="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <div v-if="user.userID" class="rounded-xl bg-slate-50 p-4">
            <dt class="text-xs font-medium text-slate-500">User ID</dt>
            <dd class="mt-1 font-mono text-sm font-semibold text-slate-900">{{ user.userID }}</dd>
          </div>
          <div v-if="user.email" class="rounded-xl bg-slate-50 p-4">
            <dt class="text-xs font-medium text-slate-500">Email</dt>
            <dd class="mt-1 text-sm font-semibold text-slate-900">{{ user.email }}</dd>
          </div>
          <div v-if="user.contact" class="rounded-xl bg-slate-50 p-4">
            <dt class="text-xs font-medium text-slate-500">Contact</dt>
            <dd class="mt-1 text-sm font-semibold text-slate-900">{{ user.contact }}</dd>
          </div>
          <div v-if="user.UniqUrl" class="rounded-xl bg-slate-50 p-4">
            <dt class="text-xs font-medium text-slate-500">Unique URL</dt>
            <dd class="mt-1 truncate text-sm font-semibold text-indigo-600">
              <a :href="user.UniqUrl" target="_blank" rel="noopener noreferrer" class="hover:underline">
                {{ user.UniqUrl }}
              </a>
            </dd>
          </div>
        </dl>
      </div>
    </main>
  </div>
</template>
