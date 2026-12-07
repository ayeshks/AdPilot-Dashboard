<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  runs: {
    type: Array,
    default: () => [],
  },
  selectedRunId: {
    type: String,
    default: '',
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['select-run'])

const expandedKeywordIndex = ref(0)

const activeRun = computed(() => {
  if (!props.runs.length) return null
  if (props.selectedRunId) {
    const found = props.runs.find((r) => r._id === props.selectedRunId)
    if (found) return found
  }
  return props.runs[0]
})

watch(
  () => activeRun.value?._id,
  () => {
    expandedKeywordIndex.value = 0
  },
)

function formatDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function isMatchedRow(result, entry) {
  if (!result?.isRanked) return false
  if (entry.position === result.rank) return true
  if (result.matchedUrl && entry.link === result.matchedUrl) return true
  return false
}
</script>

<template>
  <section class="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
    <!-- Section Header -->
    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
      <div>
        <h3 class="text-base font-bold text-slate-900">Ranking Positions &amp; Recent Runs</h3>
        <p class="mt-0.5 text-xs text-slate-500">
          Select a scraping run to inspect keyword rank positions and Top 10 SERP competitors.
        </p>
      </div>
      <span class="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
        Last {{ runs.length }} {{ runs.length === 1 ? 'run' : 'runs' }}
      </span>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="loading && runs.length === 0" class="mt-5 space-y-4">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div v-for="n in 3" :key="n" class="h-24 animate-pulse rounded-xl bg-slate-100" />
      </div>
      <div class="h-56 animate-pulse rounded-xl bg-slate-100" />
    </div>

    <!-- Empty State -->
    <div
      v-else-if="runs.length === 0"
      class="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center"
    >
      <p class="text-sm font-semibold text-slate-700">No scraping runs recorded yet</p>
      <p class="mt-1 text-xs text-slate-500">
        Enter a domain above and click &ldquo;Run Scraping&rdquo; to inspect ranking positions.
      </p>
    </div>

    <div v-else class="mt-5 space-y-6">
      <!-- Recent Runs Selector Strip -->
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <button
          v-for="run in runs"
          :key="run._id"
          type="button"
          class="flex min-w-0 cursor-pointer flex-col rounded-xl border p-4 text-left transition"
          :class="
            activeRun?._id === run._id
              ? 'border-indigo-500 bg-indigo-50/50 ring-2 ring-indigo-500/15'
              : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
          "
          @click="emit('select-run', run._id)"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono text-xs font-bold text-indigo-700">
              {{ run.scrapName || `scrap${run.runNumber}` }}
            </span>
            <span
              class="rounded-full px-2 py-0.5 text-[11px] font-semibold"
              :class="
                (run.summary?.rankedCount || 0) > 0
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-slate-100 text-slate-600'
              "
            >
              {{ run.summary?.rankedCount || 0 }}/{{ run.summary?.totalKeywords || 0 }} Ranked
            </span>
          </div>

          <p class="mt-2 truncate font-mono text-sm font-bold text-slate-900">
            {{ run.domain }}
          </p>

          <div class="mt-2 flex items-center justify-between gap-2 text-[11px] text-slate-500">
            <span class="uppercase">{{ run.country || 'us' }} / {{ run.language || 'en' }}</span>
            <span>{{ formatDate(run.createdAt) }}</span>
          </div>
        </button>
      </div>

      <!-- Active Run Details -->
      <div v-if="activeRun" class="space-y-5">
        <!-- Run Summary Banner -->
        <div class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-xs font-bold text-white">
                {{ activeRun.scrapName || `Run #${activeRun.runNumber}` }}
              </span>
              <h4 class="truncate font-mono text-sm font-bold text-slate-900">
                {{ activeRun.domain }}
              </h4>
            </div>
            <p class="mt-1 text-xs text-slate-500">
              Checked {{ formatDate(activeRun.createdAt) }}
              <span class="mx-1.5 text-slate-300">•</span>
              {{ (activeRun.country || 'us').toUpperCase() }} / {{ (activeRun.language || 'en').toUpperCase() }}
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <div class="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-center">
              <p class="text-[10px] font-medium text-slate-500 uppercase">Keywords</p>
              <p class="text-sm font-bold text-slate-900">{{ activeRun.summary?.totalKeywords ?? 0 }}</p>
            </div>
            <div class="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-center">
              <p class="text-[10px] font-medium text-emerald-700 uppercase">Ranked</p>
              <p class="text-sm font-bold text-emerald-700">{{ activeRun.summary?.rankedCount ?? 0 }}</p>
            </div>
            <div class="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-center">
              <p class="text-[10px] font-medium text-amber-700 uppercase">Not Ranked</p>
              <p class="text-sm font-bold text-amber-700">{{ activeRun.summary?.notRankedCount ?? 0 }}</p>
            </div>
            <div
              v-if="(activeRun.summary?.failedCount ?? 0) > 0"
              class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-center"
            >
              <p class="text-[10px] font-medium text-rose-700 uppercase">Failed</p>
              <p class="text-sm font-bold text-rose-700">{{ activeRun.summary?.failedCount }}</p>
            </div>
          </div>
        </div>

        <!-- Per-Keyword Ranking Cards -->
        <div
          v-for="(res, idx) in activeRun.results || []"
          :key="`${activeRun._id}-${res.keyword}-${idx}`"
          class="overflow-hidden rounded-2xl border border-slate-200 bg-white"
        >
          <!-- Keyword Ranking Header -->
          <div class="flex flex-col gap-4 border-b border-slate-100 bg-slate-50/50 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div class="flex min-w-0 items-center gap-4">
              <!-- Visual Rank Position Badge -->
              <div
                class="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl font-mono shadow-xs"
                :class="
                  res.isRanked
                    ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white'
                    : 'border border-slate-200 bg-slate-100 text-slate-500'
                "
              >
                <span class="text-[10px] font-medium uppercase opacity-80">Rank</span>
                <span class="text-lg font-extrabold leading-none">
                  {{ res.isRanked && res.rank != null ? `#${res.rank}` : '—' }}
                </span>
              </div>

              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <h5 class="text-base font-bold text-slate-900">{{ res.keyword }}</h5>
                  <span
                    class="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                    :class="
                      res.isRanked
                        ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border border-slate-200 bg-slate-100 text-slate-600'
                    "
                  >
                    {{ res.rankStatus || (res.isRanked ? `Rank #${res.rank}` : 'Not Ranked') }}
                  </span>
                </div>

                <p v-if="res.matchedUrl" class="mt-1 truncate text-xs text-slate-600">
                  Matched URL:
                  <a
                    :href="res.matchedUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="font-medium text-indigo-600 hover:underline"
                  >
                    {{ res.matchedUrl }}
                  </a>
                </p>
                <p v-else-if="res.error" class="mt-1 text-xs font-medium text-rose-600">
                  Error: {{ res.error }}
                </p>
                <p v-else class="mt-1 text-xs text-slate-500">
                  Domain <span class="font-mono font-medium text-slate-700">{{ res.domain }}</span> did not appear in the Top 10 results.
                </p>
              </div>
            </div>

            <button
              v-if="res.top10?.length"
              type="button"
              class="shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              @click="expandedKeywordIndex = expandedKeywordIndex === idx ? -1 : idx"
            >
              {{ expandedKeywordIndex === idx ? 'Hide SERP Top 10' : `Show SERP (${res.top10.length})` }}
            </button>
          </div>

          <!-- Top 10 SERP Breakdown -->
          <div v-if="expandedKeywordIndex === idx && res.top10?.length" class="divide-y divide-slate-100">
            <div
              v-for="entry in res.top10"
              :key="`${activeRun._id}-${idx}-${entry.position}`"
              class="flex items-start gap-3.5 p-4 transition"
              :class="isMatchedRow(res, entry) ? 'bg-emerald-50/70' : 'hover:bg-slate-50/60'"
            >
              <span
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold"
                :class="
                  isMatchedRow(res, entry)
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700'
                "
              >
                #{{ entry.position }}
              </span>

              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-2">
                  <a
                    :href="entry.link"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-sm font-semibold text-slate-900 hover:text-indigo-600 hover:underline"
                  >
                    {{ entry.title }}
                  </a>
                  <span
                    v-if="isMatchedRow(res, entry)"
                    class="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white uppercase"
                  >
                    Matched Domain
                  </span>
                </div>

                <div class="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs">
                  <span class="font-mono font-medium text-indigo-700">{{ entry.domain }}</span>
                  <span class="text-slate-300">•</span>
                  <a
                    :href="entry.link"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="max-w-full truncate text-slate-400 hover:text-slate-600 hover:underline"
                  >
                    {{ entry.link }}
                  </a>
                </div>

                <p v-if="entry.snippet" class="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {{ entry.snippet }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
