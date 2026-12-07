<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  keywordCount: {
    type: Number,
    default: 0,
  },
  recentRunsCount: {
    type: Number,
    default: 0,
  },
  latestRun: {
    type: Object,
    default: null,
  },
  addingKeyword: {
    type: Boolean,
    default: false,
  },
  runningScraping: {
    type: Boolean,
    default: false,
  },
  refreshing: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['add-keyword', 'run-scraping', 'refresh'])

const keywordInput = ref('')
const domainInput = ref(props.latestRun?.domain || '')
const keywordError = ref('')
const domainError = ref('')

watch(
  () => props.latestRun?.domain,
  (nextDomain) => {
    if (nextDomain && !domainInput.value) {
      domainInput.value = nextDomain
    }
  },
)

function submitKeyword() {
  keywordError.value = ''
  const trimmed = keywordInput.value.trim()
  if (!trimmed) {
    keywordError.value = 'Enter a keyword to track (e.g. digital marketing).'
    return
  }

  emit('add-keyword', trimmed, () => {
    keywordInput.value = ''
  })
}

function normalizeDomain(raw) {
  return raw
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')
    .trim()
}

function submitRun() {
  domainError.value = ''
  const cleanedDomain = normalizeDomain(domainInput.value)
  if (!cleanedDomain) {
    domainError.value = 'Enter a target domain (e.g. en.wikipedia.org).'
    return
  }
  domainInput.value = cleanedDomain
  emit('run-scraping', cleanedDomain)
}
</script>

<template>
  <div class="space-y-5">
    <!-- Top Hero Summary Banner -->
    <section
      class="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 p-6 text-white shadow-lg sm:p-7"
    >
      <div class="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full bg-indigo-600/30 blur-3xl" />
      <div class="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-cyan-500/20 blur-3xl" />

      <div class="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div class="max-w-2xl">
          <span
            class="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-200"
          >
            <span class="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            SERP Rank Tracker
          </span>
          <h2 class="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Keyword Scraping &amp; Rankings
          </h2>
          <p class="mt-1.5 text-sm leading-relaxed text-slate-300">
            Add target keywords, run live domain SERP scraping, and inspect Top 10 ranking positions across recent runs.
          </p>
        </div>

        <button
          type="button"
          :disabled="refreshing || runningScraping"
          class="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
          @click="emit('refresh')"
        >
          <svg
            class="h-4 w-4"
            :class="refreshing ? 'animate-spin' : ''"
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
          <span>Refresh Data</span>
        </button>
      </div>

      <!-- Compact Metrics Row -->
      <div class="relative z-10 mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div class="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
          <p class="text-[11px] font-medium text-slate-400">Saved Keywords</p>
          <p class="mt-1 text-xl font-bold text-white">{{ keywordCount }}</p>
        </div>

        <div class="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
          <p class="text-[11px] font-medium text-slate-400">Recent Runs</p>
          <p class="mt-1 text-xl font-bold text-white">{{ recentRunsCount }}</p>
        </div>

        <div class="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
          <p class="text-[11px] font-medium text-slate-400">Latest Run</p>
          <p class="mt-1 truncate font-mono text-base font-bold text-cyan-300">
            {{ latestRun ? latestRun.scrapName || `Run #${latestRun.runNumber}` : '—' }}
          </p>
        </div>

        <div class="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
          <p class="text-[11px] font-medium text-slate-400">Latest Ranked</p>
          <p class="mt-1 text-xl font-bold text-emerald-400">
            {{
              latestRun?.summary
                ? `${latestRun.summary.rankedCount}/${latestRun.summary.totalKeywords}`
                : '—'
            }}
          </p>
        </div>
      </div>
    </section>

    <!-- Action Cards: Add Keyword + Run Scraping -->
    <section class="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <!-- Add Keyword Card -->
      <div class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h3 class="text-base font-bold text-slate-900">Add Keyword</h3>
            <p class="mt-1 text-xs text-slate-500">
              Save a keyword to include in your SERP ranking checks.
            </p>
          </div>
          <span class="rounded-lg bg-indigo-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-indigo-700">
            POST /keyword
          </span>
        </div>

        <form class="mt-4 flex flex-col gap-3 sm:flex-row" novalidate @submit.prevent="submitKeyword">
          <div class="min-w-0 flex-1">
            <input
              v-model="keywordInput"
              type="text"
              placeholder="e.g. digital marketing"
              :disabled="addingKeyword"
              class="block w-full rounded-xl border bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 disabled:opacity-60"
              :class="
                keywordError
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
              "
              @input="keywordError = ''"
            />
            <p v-if="keywordError" class="mt-1 text-xs font-medium text-rose-600">
              {{ keywordError }}
            </p>
          </div>

          <button
            type="submit"
            :disabled="addingKeyword"
            class="inline-flex h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg
              v-if="addingKeyword"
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
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>{{ addingKeyword ? 'Adding...' : 'Add Keyword' }}</span>
          </button>
        </form>
      </div>

      <!-- Run Scraping Card -->
      <div class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h3 class="text-base font-bold text-slate-900">Run Domain Scraping</h3>
            <p class="mt-1 text-xs text-slate-500">
              Check your target domain&apos;s live ranking position across your saved keywords.
            </p>
          </div>
          <span class="rounded-lg bg-emerald-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-700">
            POST /run
          </span>
        </div>

        <form class="mt-4 flex flex-col gap-3 sm:flex-row" novalidate @submit.prevent="submitRun">
          <div class="min-w-0 flex-1">
            <input
              v-model="domainInput"
              type="text"
              placeholder="e.g. en.wikipedia.org"
              :disabled="runningScraping"
              class="block w-full rounded-xl border bg-slate-50/70 px-3.5 py-2.5 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 disabled:opacity-60"
              :class="
                domainError
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
              "
              @input="domainError = ''"
            />
            <p v-if="domainError" class="mt-1 text-xs font-medium text-rose-600">
              {{ domainError }}
            </p>
          </div>

          <button
            type="submit"
            :disabled="runningScraping"
            class="inline-flex h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-cyan-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg
              v-if="runningScraping"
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
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
            <span>{{ runningScraping ? 'Scraping...' : 'Run Scraping' }}</span>
          </button>
        </form>
      </div>
    </section>
  </div>
</template>
