<script setup>
import { computed, ref } from 'vue'
import { APP_CONFIG, getAccessToken, getStoredUser } from '@/services/appSetting'

const user = computed(() => getStoredUser())
const accessToken = computed(() => getAccessToken() || '')

const includeTokenInConfig = ref(false)
const copiedField = ref('')

const mcpEndpointUrl = computed(
  () => user.value?.UniqUrl || `${APP_CONFIG.API_BASE_URL.replace(/\/api$/, '')}/mcp`,
)

const mcpConfigJson = computed(() => {
  const authHeader = includeTokenInConfig.value
    ? `Bearer ${accessToken.value || '<YOUR_JWT_TOKEN>'}`
    : 'Bearer <YOUR_JWT_TOKEN>'

  return JSON.stringify(
    {
      mcpServers: {
        adpilot: {
          url: mcpEndpointUrl.value,
          headers: {
            Authorization: authHeader,
          },
        },
      },
    },
    null,
    2,
  )
})

const statusCards = computed(() => [
  {
    label: 'Connection Status',
    value: 'Active',
    hint: 'Ready for MCP client requests',
    badge: 'Online',
  },
  {
    label: 'Workspace User ID',
    value: user.value?.userID || '—',
    hint: user.value?.email || 'Signed in account',
  },
  {
    label: 'Transport Protocol',
    value: 'HTTP / JSON-RPC',
    hint: 'Authenticated via Bearer JWT',
  },
])

const mcpCapabilities = [
  {
    name: 'Campaign Management',
    description: 'Query, create, and update AdPilot ad campaigns directly from MCP-compatible AI clients.',
    status: 'Enabled',
  },
  {
    name: 'Performance Insights',
    description: 'Fetch ROAS, CTR, spend pacing, and channel breakdowns on demand.',
    status: 'Enabled',
  },
  {
    name: 'Workspace Context',
    description: 'Scoped securely to your unique AdPilot endpoint and authenticated user profile.',
    status: 'Scoped',
  },
]

async function copyText(text, key) {
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
    copiedField.value = key
    setTimeout(() => {
      if (copiedField.value === key) copiedField.value = ''
    }, 2000)
  } catch {
    copiedField.value = ''
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Hero Banner -->
    <section
      class="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 p-6 text-white shadow-lg sm:p-8"
    >
      <div class="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-indigo-600/30 blur-3xl" />
      <div class="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-cyan-500/20 blur-3xl" />

      <div class="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div class="max-w-2xl">
          <div class="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-200">
            <span class="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Model Context Protocol
          </div>
          <h2 class="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            AdPilot MCP Endpoint
          </h2>
          <p class="mt-2 text-sm leading-relaxed text-slate-300">
            Connect AI assistants and automation tools to your AdPilot workspace using your unique MCP URL and JWT token.
          </p>
        </div>

        <button
          type="button"
          class="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:from-indigo-400 hover:to-cyan-400"
          @click="copyText(mcpEndpointUrl, 'hero-url')"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          <span>{{ copiedField === 'hero-url' ? 'Endpoint Copied!' : 'Copy MCP URL' }}</span>
        </button>
      </div>
    </section>

    <!-- Status Summary Cards -->
    <section class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div
        v-for="card in statusCards"
        :key="card.label"
        class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
      >
        <div class="flex items-center justify-between">
          <p class="text-xs font-medium text-slate-500">{{ card.label }}</p>
          <span
            v-if="card.badge"
            class="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700"
          >
            {{ card.badge }}
          </span>
        </div>
        <p class="mt-2 truncate font-mono text-lg font-bold text-slate-900">{{ card.value }}</p>
        <p class="mt-1 truncate text-xs text-slate-500">{{ card.hint }}</p>
      </div>
    </section>

    <!-- Endpoint & Client Configuration -->
    <section class="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <!-- Left: Endpoint Details -->
      <div class="min-w-0 space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-5">
        <div>
          <h3 class="text-base font-bold text-slate-900">Your Unique MCP URL</h3>
          <p class="mt-1 text-xs text-slate-500">
            Use this personal endpoint URL when adding AdPilot to any MCP client.
          </p>
        </div>

        <div class="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <code class="min-w-0 flex-1 truncate text-xs font-medium text-indigo-700">
            {{ mcpEndpointUrl }}
          </code>
          <button
            type="button"
            class="shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            @click="copyText(mcpEndpointUrl, 'url')"
          >
            {{ copiedField === 'url' ? 'Copied' : 'Copy' }}
          </button>
        </div>

        <div class="space-y-3 border-t border-slate-100 pt-4">
          <h4 class="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            MCP Capabilities
          </h4>
          <div
            v-for="cap in mcpCapabilities"
            :key="cap.name"
            class="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
          >
            <div class="flex items-center justify-between gap-2">
              <p class="text-sm font-semibold text-slate-900">{{ cap.name }}</p>
              <span class="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                {{ cap.status }}
              </span>
            </div>
            <p class="mt-1 text-xs leading-relaxed text-slate-500">{{ cap.description }}</p>
          </div>
        </div>
      </div>

      <!-- Right: Client JSON Config -->
      <div class="flex min-w-0 flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-7">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 class="text-base font-bold text-slate-900">Client Configuration (JSON)</h3>
            <p class="mt-1 text-xs text-slate-500">
              Paste this snippet into your MCP client settings file.
            </p>
          </div>

          <div class="flex items-center gap-2">
            <label class="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 select-none">
              <input
                v-model="includeTokenInConfig"
                type="checkbox"
                class="h-3.5 w-3.5 rounded accent-indigo-600"
              />
              <span>Reveal token</span>
            </label>

            <button
              type="button"
              class="cursor-pointer rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
              @click="copyText(mcpConfigJson, 'json')"
            >
              {{ copiedField === 'json' ? 'Copied JSON' : 'Copy JSON' }}
            </button>
          </div>
        </div>

        <pre
          class="mt-4 max-w-full flex-1 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100"
        ><code>{{ mcpConfigJson }}</code></pre>

        <p class="mt-3 text-xs text-slate-400">
          Keep your Bearer JWT token private. Signing out clears the cookie immediately.
        </p>
      </div>
    </section>
  </div>
</template>
