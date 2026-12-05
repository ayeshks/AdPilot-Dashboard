<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { getStoredUser } from '@/services/appSetting'

const user = computed(() => getStoredUser())

const metrics = [
  { label: 'Blended ROAS', value: '4.8x', delta: '+18.4%' },
  { label: 'Active Campaigns', value: '128', delta: '+12 live' },
  { label: 'Avg. CTR', value: '3.92%', delta: '+0.64%' },
  { label: 'MCP Requests', value: '1,420', delta: '99.9% ok' },
]
</script>

<template>
  <div class="space-y-6">
    <!-- Welcome Card -->
    <div class="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
      <div>
        <h2 class="text-xl font-bold tracking-tight text-slate-900">
          Welcome back{{ user?.name ? `, ${user.name}` : '' }}
        </h2>
        <p class="mt-1 text-sm text-slate-500">
          Here is a snapshot of your AdPilot workspace and connected MCP channel.
        </p>
      </div>
      <RouterLink
        to="/dashboard/mcp"
        class="inline-flex shrink-0 items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
      >
        Open MCP Setup
      </RouterLink>
    </div>

    <!-- Metrics Strip -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div
        v-for="metric in metrics"
        :key="metric.label"
        class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
      >
        <p class="text-xs font-medium text-slate-500">{{ metric.label }}</p>
        <p class="mt-2 text-2xl font-bold tracking-tight text-slate-900">{{ metric.value }}</p>
        <p class="mt-1 text-xs font-semibold text-emerald-600">{{ metric.delta }}</p>
      </div>
    </div>

    <!-- Account Info -->
    <div v-if="user" class="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <h3 class="text-base font-bold text-slate-900">Authenticated Profile</h3>
      <dl class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div v-if="user.userID" class="rounded-xl bg-slate-50 p-4">
          <dt class="text-xs font-medium text-slate-500">User ID</dt>
          <dd class="mt-1 font-mono text-sm font-semibold text-slate-900">{{ user.userID }}</dd>
        </div>
        <div v-if="user.email" class="rounded-xl bg-slate-50 p-4">
          <dt class="text-xs font-medium text-slate-500">Email</dt>
          <dd class="mt-1 truncate text-sm font-semibold text-slate-900">{{ user.email }}</dd>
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
  </div>
</template>
