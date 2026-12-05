<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { extractApiError, metaApi } from '@/services/appSetting'

const props = defineProps({
  userId: {
    type: String,
    default: '',
  },
  metaInfo: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['connected'])

const isExpanded = ref(false)
const showMetaToken = ref(false)
const isSaving = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const form = reactive({
  metaToken: '',
  metaAdAccountId: props.metaInfo?.metaAdAccountId || '',
})

const fieldErrors = reactive({
  metaToken: '',
  metaAdAccountId: '',
})

watch(
  () => props.metaInfo?.metaAdAccountId,
  (nextAccountId) => {
    if (nextAccountId && !form.metaAdAccountId) {
      form.metaAdAccountId = nextAccountId
    }
  },
)

const isConfigured = computed(() => Boolean(props.metaInfo?.configured))

function toggleExpand() {
  isExpanded.value = !isExpanded.value
}

function validateForm() {
  fieldErrors.metaToken = ''
  fieldErrors.metaAdAccountId = ''
  errorMessage.value = ''
  successMessage.value = ''

  let valid = true

  if (!form.metaToken.trim()) {
    fieldErrors.metaToken = 'Meta access token is required.'
    valid = false
  }

  if (!form.metaAdAccountId.trim()) {
    fieldErrors.metaAdAccountId = 'Meta Ad Account ID is required (e.g. act_1234567890).'
    valid = false
  }

  return valid
}

async function handleSubmit() {
  if (!validateForm() || isSaving.value) return

  isSaving.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    const response = await metaApi.saveMetaToken({
      userID: props.userId,
      metaToken: form.metaToken.trim(),
      metaAdAccountId: form.metaAdAccountId.trim(),
    })

    successMessage.value =
      response?.userMessage || 'Meta token and Ad Account ID saved successfully.'
    form.metaToken = ''
    emit('connected', response)
  } catch (err) {
    errorMessage.value =
      err?.code === 'ERR_NETWORK'
        ? 'Unable to reach the AdPilot server. Please verify the API connection.'
        : extractApiError(
            err?.response?.data,
            err?.message || 'Failed to connect Meta Ads account.',
          )
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <section
    class="overflow-hidden rounded-2xl border bg-white shadow-xs transition"
    :class="isExpanded ? 'border-blue-200 ring-1 ring-blue-500/10' : 'border-slate-200/80'"
  >
    <!-- Clickable Accordion Header -->
    <button
      type="button"
      :aria-expanded="isExpanded"
      class="flex w-full cursor-pointer items-center justify-between gap-4 p-5 text-left transition hover:bg-slate-50/80 sm:p-6"
      @click="toggleExpand"
    >
      <div class="flex min-w-0 items-center gap-4">
        <!-- Meta Icon Badge -->
        <div
          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-600/25"
        >
          <svg
            class="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z" />
          </svg>
        </div>

        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <h3 class="text-base font-bold text-slate-900">Meta Connect</h3>
            <span
              class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
              :class="
                isConfigured
                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border border-amber-200 bg-amber-50 text-amber-700'
              "
            >
              <span
                class="h-1.5 w-1.5 rounded-full"
                :class="isConfigured ? 'bg-emerald-500' : 'bg-amber-500'"
              />
              {{ isConfigured ? 'Connected' : 'Not Connected' }}
            </span>
          </div>

          <p class="mt-1 truncate text-xs text-slate-500">
            <template v-if="isConfigured">
              Token: <span class="font-mono font-medium text-slate-700">{{ metaInfo?.metaTokenPreview || 'Configured' }}</span>
              <span class="mx-1.5 text-slate-300">•</span>
              Ad Account:
              <span class="font-mono font-medium text-slate-700">
                {{ metaInfo?.metaAdAccountId || 'Not linked yet' }}
              </span>
            </template>
            <template v-else>
              Click to expand and connect your Meta Ads access token &amp; Ad Account ID.
            </template>
          </p>
        </div>
      </div>

      <!-- Expand Indicator -->
      <div class="flex shrink-0 items-center gap-2">
        <span class="hidden text-xs font-semibold text-blue-600 sm:inline">
          {{ isExpanded ? 'Collapse' : isConfigured ? 'Update' : 'Configure' }}
        </span>
        <span
          class="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-transform duration-200"
          :class="isExpanded ? 'rotate-180 border-blue-200 text-blue-600' : ''"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </div>
    </button>

    <!-- Expanded Form Body -->
    <div v-if="isExpanded" class="border-t border-slate-100 bg-slate-50/50 p-5 sm:p-6">
      <!-- Feedback Alerts -->
      <div
        v-if="successMessage"
        role="status"
        class="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800"
      >
        <svg class="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="20 6 9 17 4 12" />
        </svg>
        <span>{{ successMessage }}</span>
      </div>

      <div
        v-if="errorMessage"
        role="alert"
        class="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
      >
        <svg class="mt-0.5 h-4 w-4 shrink-0 text-rose-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <span>{{ errorMessage }}</span>
      </div>

      <form class="space-y-4" novalidate @submit.prevent="handleSubmit">
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <!-- Meta Access Token -->
          <div>
            <label for="meta-token" class="mb-1.5 block text-xs font-semibold text-slate-700">
              Meta Access Token
            </label>
            <div class="relative">
              <input
                id="meta-token"
                v-model="form.metaToken"
                :type="showMetaToken ? 'text' : 'password'"
                autocomplete="off"
                :placeholder="
                  metaInfo?.metaTokenPreview
                    ? `Current: ${metaInfo.metaTokenPreview} (paste new token)`
                    : 'EAAGm0PX4ZCps...'
                "
                :disabled="isSaving"
                class="block w-full rounded-xl border bg-white py-2.5 pr-11 pl-3.5 font-mono text-xs text-slate-900 placeholder:font-sans placeholder:text-slate-400 transition focus:outline-none focus:ring-2 disabled:opacity-60"
                :class="
                  fieldErrors.metaToken
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 hover:border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
                "
                @input="fieldErrors.metaToken = ''"
              />
              <button
                type="button"
                :aria-label="showMetaToken ? 'Hide token' : 'Show token'"
                class="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3 text-slate-400 hover:text-slate-600"
                @click="showMetaToken = !showMetaToken"
              >
                <svg v-if="showMetaToken" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
                <svg v-else class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
            <p v-if="fieldErrors.metaToken" class="mt-1 text-xs font-medium text-rose-600">
              {{ fieldErrors.metaToken }}
            </p>
          </div>

          <!-- Meta Ad Account ID -->
          <div>
            <label for="meta-ad-account-id" class="mb-1.5 block text-xs font-semibold text-slate-700">
              Meta Ad Account ID
            </label>
            <input
              id="meta-ad-account-id"
              v-model="form.metaAdAccountId"
              type="text"
              autocomplete="off"
              placeholder="act_1234567890"
              :disabled="isSaving"
              class="block w-full rounded-xl border bg-white px-3.5 py-2.5 font-mono text-xs text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 disabled:opacity-60"
              :class="
                fieldErrors.metaAdAccountId
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 hover:border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
              "
              @input="fieldErrors.metaAdAccountId = ''"
            />
            <p v-if="fieldErrors.metaAdAccountId" class="mt-1 text-xs font-medium text-rose-600">
              {{ fieldErrors.metaAdAccountId }}
            </p>
          </div>
        </div>

        <!-- Footer Actions -->
        <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p class="text-xs text-slate-500">
            Saves credentials for user <span class="font-mono font-medium text-slate-700">{{ userId || '—' }}</span> via <code class="rounded bg-slate-200/70 px-1.5 py-0.5 text-[11px] text-slate-700">POST /api/meta/token</code>.
          </p>

          <button
            type="submit"
            :disabled="isSaving || !userId"
            class="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:from-blue-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg
              v-if="isSaving"
              class="h-3.5 w-3.5 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span>{{ isSaving ? 'Connecting...' : 'Save & Generate Meta Token' }}</span>
          </button>
        </div>
      </form>
    </div>
  </section>
</template>
