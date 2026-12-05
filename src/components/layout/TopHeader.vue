<script setup>
defineProps({
  title: {
    type: String,
    default: 'Dashboard',
  },
  subtitle: {
    type: String,
    default: '',
  },
  user: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['open-mobile'])
</script>

<template>
  <header class="z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
    <div class="flex min-w-0 items-center gap-3">
      <!-- Mobile Menu Trigger -->
      <button
        type="button"
        aria-label="Open navigation"
        class="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 lg:hidden"
        @click="emit('open-mobile')"
      >
        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <div class="min-w-0">
        <h1 class="truncate text-lg font-bold tracking-tight text-slate-900">{{ title }}</h1>
        <p v-if="subtitle" class="hidden truncate text-xs text-slate-500 sm:block">
          {{ subtitle }}
        </p>
      </div>
    </div>

    <!-- Right Status & User Pill -->
    <div class="flex items-center gap-3">
      <span
        class="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 sm:inline-flex"
      >
        <span class="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        MCP Ready
      </span>

      <div
        v-if="user?.userID"
        class="hidden rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-600 md:block"
      >
        {{ user.userID }}
      </div>
    </div>
  </header>
</template>
