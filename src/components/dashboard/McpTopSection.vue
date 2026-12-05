<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  mcpData: {
    type: Object,
    default: null,
  },
  userId: {
    type: String,
    default: '',
  },
  loading: {
    type: Boolean,
    default: false,
  },
  generatingToken: {
    type: Boolean,
    default: false,
  },
  errorMessage: {
    type: String,
    default: '',
  },
  statusNotice: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['generate-token', 'refresh'])

const showFullToken = ref(false)
const copiedKey = ref('')

const mcpUrl = computed(() => props.mcpData?.mcpUrl || '')
const authToken = computed(() => props.mcpData?.authToken || '')

const maskedAuthToken = computed(() => {
  const token = authToken.value
  if (!token) return 'Not generated'
  if (showFullToken.value || token.length <= 16) return token
  return `${token.slice(0, 10)}••••••••••••${token.slice(-6)}`
})

const formattedCreatedAt = computed(() => {
  if (!props.mcpData?.createdAt) return '—'
  const date = new Date(props.mcpData.createdAt)
  if (Number.isNaN(date.getTime())) return props.mcpData.createdAt
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
})

async function copyText(text, key) {
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
    copiedKey.value = key
    setTimeout(() => {
      if (copiedKey.value === key) copiedKey.value = ''
    }, 2000)
  } catch {
    copiedKey.value = ''
  }
}
</script>

<template>
  <section
    class="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 p-6 text-white shadow-lg sm:p-8"
  >
    <!-- Ambient Gradients -->
    <div class="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-indigo-600/30 blur-3xl" />
    <div class="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-cyan-500/20 blur-3xl" />

    <div class="relative z-10 space-y-6">
      <!-- Top Row: Title & Actions -->
      <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div class="max-w-2xl">
          <div class="flex flex-wrap items-center gap-2">
            <span
              class="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-200"
            >
              <span
                class="h-1.5 w-1.5 rounded-full"
                :class="mcpUrl ? 'bg-emerald-400' : 'bg-amber-400'"
              />
              Model Context Protocol
            </span>
            <span
              v-if="mcpUrl"
              class="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300"
            >
              Active
            </span>
          </div>

          <h2 class="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            AdPilot MCP Connection
          </h2>
          <p class="mt-1.5 text-sm leading-relaxed text-slate-300">
            Use your authenticated MCP URL below to connect Claude Web, Claude Desktop, or Claude Code CLI directly to AdPilot.
          </p>
        </div>

        <!-- Primary Action Buttons -->
        <div class="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            :disabled="generatingToken || loading || !userId"
            class="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:from-indigo-400 hover:to-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
            @click="emit('generate-token')"
          >
            <svg
              v-if="generatingToken"
              class="h-4 w-4 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <svg
              v-else
              class="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
            </svg>
            <span>
              {{
                generatingToken
                  ? 'Generating...'
                  : mcpUrl
                    ? 'Regenerate Auth Token'
                    : 'Generate Auth Token'
              }}
            </span>
          </button>

          <button
            type="button"
            :disabled="loading || generatingToken"
            class="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
            @click="emit('refresh')"
          >
            <svg
              class="h-4 w-4"
              :class="loading ? 'animate-spin' : ''"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
              <path d="M16 16h5v5" />
            </svg>
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <!-- Error / Status Banners -->
      <div
        v-if="errorMessage"
        role="alert"
        class="flex items-start gap-3 rounded-xl border border-rose-400/30 bg-rose-500/15 px-4 py-3 text-xs text-rose-200"
      >
        <svg class="mt-0.5 h-4 w-4 shrink-0 text-rose-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <span>{{ errorMessage }}</span>
      </div>

      <div
        v-else-if="statusNotice"
        role="status"
        class="flex items-start gap-3 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200"
      >
        <svg class="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="20 6 9 17 4 12" />
        </svg>
        <span>{{ statusNotice }}</span>
      </div>

      <!-- Loading Skeleton -->
      <div v-if="loading && !mcpUrl" class="space-y-3 rounded-xl border border-white/10 bg-white/[0.04] p-4">
        <div class="h-3.5 w-36 animate-pulse rounded bg-white/15" />
        <div class="h-11 w-full animate-pulse rounded-lg bg-white/10" />
      </div>

      <!-- MCP URL Highlight Box -->
      <div
        v-else
        class="rounded-xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xs"
      >
        <div class="mb-2 flex items-center justify-between gap-2">
          <span class="text-xs font-semibold tracking-wide text-cyan-300 uppercase">
            MCP Server URL
          </span>
          <span v-if="mcpData?.baseUrl" class="hidden text-xs text-slate-400 sm:inline">
            Host: {{ mcpData.baseUrl }}
          </span>
        </div>

        <div class="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div class="min-w-0 flex-1 overflow-x-auto rounded-lg border border-white/10 bg-slate-900/90 px-3.5 py-2.5">
            <code class="block whitespace-nowrap font-mono text-xs text-indigo-200 sm:text-[13px]">
              {{ mcpUrl || 'Click "Generate Auth Token" to create your MCP server URL.' }}
            </code>
          </div>

          <button
            type="button"
            :disabled="!mcpUrl"
            class="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            @click="copyText(mcpUrl, 'mcpUrl')"
          >
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            <span>{{ copiedKey === 'mcpUrl' ? 'Copied URL!' : 'Copy MCP URL' }}</span>
          </button>
        </div>
      </div>

      <!-- Compact Metadata Strip -->
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div class="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
          <p class="text-[11px] font-medium text-slate-400">User ID</p>
          <p class="mt-1 truncate font-mono text-xs font-semibold text-white">
            {{ mcpData?.userID || userId || '—' }}
          </p>
        </div>

        <div class="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
          <div class="flex items-center justify-between gap-2">
            <p class="text-[11px] font-medium text-slate-400">MCP Auth Token</p>
            <div v-if="authToken" class="flex items-center gap-2">
              <button
                type="button"
                class="cursor-pointer text-[11px] font-medium text-cyan-300 hover:text-cyan-200"
                @click="showFullToken = !showFullToken"
              >
                {{ showFullToken ? 'Hide' : 'Show' }}
              </button>
              <button
                type="button"
                class="cursor-pointer text-[11px] font-medium text-indigo-300 hover:text-indigo-200"
                @click="copyText(authToken, 'authToken')"
              >
                {{ copiedKey === 'authToken' ? 'Copied' : 'Copy' }}
              </button>
            </div>
          </div>
          <p class="mt-1 truncate font-mono text-xs font-semibold text-white">
            {{ maskedAuthToken }}
          </p>
        </div>

        <div class="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
          <p class="text-[11px] font-medium text-slate-400">Token Created</p>
          <p class="mt-1 truncate text-xs font-semibold text-white">
            {{ formattedCreatedAt }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
