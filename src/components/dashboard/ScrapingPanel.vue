<script setup>
import { computed, onMounted, ref } from 'vue'
import { extractApiError, getStoredUser, scrapingApi } from '@/services/appSetting'
import ScrapingActionsBar from '@/components/dashboard/ScrapingActionsBar.vue'
import ScrapingKeywordsCard from '@/components/dashboard/ScrapingKeywordsCard.vue'
import ScrapingRankingsPanel from '@/components/dashboard/ScrapingRankingsPanel.vue'

const user = computed(() => getStoredUser())
const userId = computed(() => user.value?.userID || '')

const keywords = ref([])
const recentRuns = ref([])
const selectedRunId = ref('')

const isLoadingKeywords = ref(false)
const isLoadingRecent = ref(false)
const isAddingKeyword = ref(false)
const isRunningScraping = ref(false)

const errorMessage = ref('')
const successMessage = ref('')

const latestRun = computed(() => recentRuns.value[0] || null)
const isRefreshing = computed(() => isLoadingKeywords.value || isLoadingRecent.value)

async function fetchKeywords() {
  if (!userId.value) return
  isLoadingKeywords.value = true
  try {
    const res = await scrapingApi.getKeywords(userId.value)
    keywords.value = res?.value?.items || []
  } catch (err) {
    errorMessage.value =
      err?.code === 'ERR_NETWORK'
        ? 'Unable to reach the AdPilot server. Please verify the API connection.'
        : extractApiError(err?.response?.data, err?.message || 'Failed to load keywords.')
  } finally {
    isLoadingKeywords.value = false
  }
}

async function fetchRecentRuns({ keepSelection = false } = {}) {
  if (!userId.value) return
  isLoadingRecent.value = true
  try {
    const res = await scrapingApi.getRecentRuns(userId.value)
    const runs = res?.value?.recentRuns || []
    recentRuns.value = runs

    if (!keepSelection || !runs.some((r) => r._id === selectedRunId.value)) {
      selectedRunId.value = runs[0]?._id || ''
    }
  } catch (err) {
    errorMessage.value =
      err?.code === 'ERR_NETWORK'
        ? 'Unable to reach the AdPilot server. Please verify the API connection.'
        : extractApiError(
            err?.response?.data,
            err?.message || 'Failed to load recent scraping runs.',
          )
  } finally {
    isLoadingRecent.value = false
  }
}

async function loadAllData() {
  if (!userId.value) {
    errorMessage.value = 'User ID not found in your active session. Please sign in again.'
    return
  }

  errorMessage.value = ''
  await Promise.all([fetchKeywords(), fetchRecentRuns({ keepSelection: true })])
}

async function handleAddKeyword(keyword, onSuccessReset) {
  if (!userId.value || isAddingKeyword.value) return

  isAddingKeyword.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    const res = await scrapingApi.addKeyword({
      userID: userId.value,
      keyword,
    })
    successMessage.value = res?.userMessage || `Keyword "${keyword}" added successfully.`
    if (typeof onSuccessReset === 'function') onSuccessReset()
    await fetchKeywords()
  } catch (err) {
    errorMessage.value =
      err?.code === 'ERR_NETWORK'
        ? 'Unable to reach the AdPilot server. Please verify the API connection.'
        : extractApiError(err?.response?.data, err?.message || 'Failed to add keyword.')
  } finally {
    isAddingKeyword.value = false
  }
}

async function handleRunScraping(domain) {
  if (!userId.value || isRunningScraping.value) return

  isRunningScraping.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    const res = await scrapingApi.runScraping({
      userID: userId.value,
      domain,
    })

    const createdRun = res?.value
    if (createdRun?._id) {
      // Prepend immediately so the user sees fresh results right away
      recentRuns.value = [
        createdRun,
        ...recentRuns.value.filter((r) => r._id !== createdRun._id),
      ]
      selectedRunId.value = createdRun._id
    }

    successMessage.value =
      res?.userMessage ||
      `Scraping completed for ${domain} (${createdRun?.summary?.rankedCount ?? 0}/${createdRun?.summary?.totalKeywords ?? 0} ranked).`

    await Promise.all([fetchKeywords(), fetchRecentRuns({ keepSelection: true })])
  } catch (err) {
    errorMessage.value =
      err?.code === 'ERR_NETWORK'
        ? 'Unable to reach the AdPilot server. Please verify the API connection.'
        : extractApiError(err?.response?.data, err?.message || 'Failed to run scraping.')
  } finally {
    isRunningScraping.value = false
  }
}

onMounted(() => {
  loadAllData()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Global Feedback Alerts -->
    <div
      v-if="errorMessage"
      role="alert"
      class="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
    >
      <span>{{ errorMessage }}</span>
      <button
        type="button"
        class="shrink-0 cursor-pointer font-semibold text-rose-600 hover:text-rose-800"
        @click="errorMessage = ''"
      >
        Dismiss
      </button>
    </div>

    <div
      v-if="successMessage"
      role="status"
      class="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800"
    >
      <span>{{ successMessage }}</span>
      <button
        type="button"
        class="shrink-0 cursor-pointer font-semibold text-emerald-700 hover:text-emerald-900"
        @click="successMessage = ''"
      >
        Dismiss
      </button>
    </div>

    <!-- 1. Hero Summary + Add Keyword + Run Scraping -->
    <ScrapingActionsBar
      :keyword-count="keywords.length"
      :recent-runs-count="recentRuns.length"
      :latest-run="latestRun"
      :adding-keyword="isAddingKeyword"
      :running-scraping="isRunningScraping"
      :refreshing="isRefreshing"
      @add-keyword="handleAddKeyword"
      @run-scraping="handleRunScraping"
      @refresh="loadAllData"
    />

    <!-- 2. Recent Runs & Ranking Positions (/api/scraping/recent/:userID) -->
    <ScrapingRankingsPanel
      :runs="recentRuns"
      :selected-run-id="selectedRunId"
      :loading="isLoadingRecent"
      @select-run="(id) => (selectedRunId = id)"
    />

    <!-- 3. Saved Keywords List (/api/scraping/:userID) -->
    <ScrapingKeywordsCard :items="keywords" :loading="isLoadingKeywords" />
  </div>
</template>
