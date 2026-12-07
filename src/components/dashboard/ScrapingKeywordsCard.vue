<script setup>
import { ref } from 'vue'

defineProps({
  items: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

const expandedId = ref(null)

function toggleRow(id) {
  expandedId.value = expandedId.value === id ? null : id
}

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

function statusBadgeClass(status) {
  if (status === 'completed') return 'border-emerald-200 bg-emerald-50 text-emerald-700'
  if (status === 'failed') return 'border-rose-200 bg-rose-50 text-rose-700'
  return 'border-amber-200 bg-amber-50 text-amber-700'
}
</script>

<template>
  <section class="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
      <div>
        <h3 class="text-base font-bold text-slate-900">Saved Keywords</h3>
        <p class="mt-0.5 text-xs text-slate-500">
          Keywords tracked for your account and their latest scraping status.
        </p>
      </div>
      <span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
        {{ items.length }} {{ items.length === 1 ? 'keyword' : 'keywords' }}
      </span>
    </div>

    <!-- Loading State -->
    <div v-if="loading && items.length === 0" class="mt-4 space-y-3">
      <div v-for="n in 3" :key="n" class="h-16 animate-pulse rounded-xl bg-slate-100" />
    </div>

    <!-- Empty State -->
    <div
      v-else-if="items.length === 0"
      class="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-8 text-center"
    >
      <p class="text-sm font-semibold text-slate-700">No keywords added yet</p>
      <p class="mt-1 text-xs text-slate-500">
        Use the Add Keyword form above to start tracking SERP positions.
      </p>
    </div>

    <!-- Keywords List -->
    <div v-else class="mt-4 divide-y divide-slate-100">
      <div v-for="item in items" :key="item._id" class="py-3.5 first:pt-0 last:pb-0">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-sm font-bold text-slate-900">{{ item.keyword }}</span>
              <span
                class="inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize"
                :class="statusBadgeClass(item.status)"
              >
                {{ item.status || 'pending' }}
              </span>
            </div>

            <div class="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span>Added {{ formatDate(item.createdAt) }}</span>
              <template v-if="item.data">
                <span class="text-slate-300">•</span>
                <span>
                  Domain:
                  <span class="font-mono font-medium text-slate-700">{{ item.data.domain }}</span>
                </span>
                <span class="text-slate-300">•</span>
                <span class="font-mono text-slate-600">
                  {{ item.data.scrapName || `Run #${item.data.runNumber}` }}
                </span>
              </template>
            </div>
          </div>

          <!-- Right Rank Pill & Expand Toggle -->
          <div class="flex shrink-0 items-center gap-2.5">
            <span
              v-if="item.data?.isRanked"
              class="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700"
            >
              <span class="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {{ item.data.rankStatus || `Rank #${item.data.rank}` }}
            </span>
            <span
              v-else-if="item.data && item.data.isRanked === false"
              class="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600"
            >
              {{ item.data.rankStatus || 'Not Ranked' }}
            </span>
            <span
              v-else
              class="inline-flex items-center rounded-xl border border-amber-200/80 bg-amber-50/70 px-3 py-1.5 text-xs font-medium text-amber-700"
            >
              Awaiting Run
            </span>

            <button
              v-if="item.data?.top10?.length"
              type="button"
              class="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              @click="toggleRow(item._id)"
            >
              {{ expandedId === item._id ? 'Hide Top 10' : 'View Top 10' }}
            </button>
          </div>
        </div>

        <!-- Inline Expandable Top 10 Snapshot -->
        <div
          v-if="expandedId === item._id && item.data?.top10?.length"
          class="mt-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5"
        >
          <div class="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <p class="text-xs font-semibold text-slate-700">
              Latest SERP Top Results ({{ item.data.scrapName }})
            </p>
            <a
              v-if="item.data.matchedUrl"
              :href="item.data.matchedUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="truncate text-xs font-medium text-indigo-600 hover:underline"
            >
              Matched: {{ item.data.matchedUrl }}
            </a>
          </div>

          <div class="space-y-2">
            <div
              v-for="entry in item.data.top10"
              :key="`${item._id}-${entry.position}`"
              class="flex items-start gap-3 rounded-lg border p-2.5 text-xs"
              :class="
                item.data.isRanked && entry.position === item.data.rank
                  ? 'border-emerald-300 bg-emerald-50/90'
                  : 'border-slate-200/70 bg-white'
              "
            >
              <span
                class="flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold"
                :class="
                  item.data.isRanked && entry.position === item.data.rank
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700'
                "
              >
                #{{ entry.position }}
              </span>
              <div class="min-w-0 flex-1">
                <a
                  :href="entry.link"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="font-semibold text-slate-900 hover:text-indigo-600 hover:underline"
                >
                  {{ entry.title }}
                </a>
                <p class="mt-0.5 truncate font-mono text-[11px] text-slate-500">
                  {{ entry.domain }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
