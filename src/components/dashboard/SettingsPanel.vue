<script setup>
import { computed, ref } from 'vue'
import { getStoredUser } from '@/services/appSetting'

const user = computed(() => getStoredUser())
const copied = ref(false)

async function copyUrl() {
  if (!user.value?.UniqUrl) return
  try {
    await navigator.clipboard.writeText(user.value.UniqUrl)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
    <h2 class="text-lg font-bold text-slate-900">Account Settings</h2>
    <p class="mt-1 text-sm text-slate-500">
      Your AdPilot profile details loaded from your active cookie session.
    </p>

    <div class="mt-6 divide-y divide-slate-100">
      <div class="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3">
        <span class="text-xs font-medium text-slate-500">Full Name</span>
        <span class="text-sm font-medium text-slate-900 sm:col-span-2">{{ user?.name || '—' }}</span>
      </div>
      <div class="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3">
        <span class="text-xs font-medium text-slate-500">Email Address</span>
        <span class="text-sm font-medium text-slate-900 sm:col-span-2">{{ user?.email || '—' }}</span>
      </div>
      <div class="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3">
        <span class="text-xs font-medium text-slate-500">Contact</span>
        <span class="text-sm font-medium text-slate-900 sm:col-span-2">{{ user?.contact || '—' }}</span>
      </div>
      <div class="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3">
        <span class="text-xs font-medium text-slate-500">User ID</span>
        <span class="font-mono text-sm font-medium text-slate-900 sm:col-span-2">{{ user?.userID || '—' }}</span>
      </div>
      <div class="grid grid-cols-1 items-center gap-2 py-3.5 sm:grid-cols-3">
        <span class="text-xs font-medium text-slate-500">Unique URL</span>
        <div class="flex items-center gap-2 sm:col-span-2">
          <span class="truncate font-mono text-sm text-indigo-600">{{ user?.UniqUrl || '—' }}</span>
          <button
            v-if="user?.UniqUrl"
            type="button"
            class="shrink-0 cursor-pointer rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            @click="copyUrl"
          >
            {{ copied ? 'Copied' : 'Copy' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
