<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Login from '@/components/Login.vue'

const router = useRouter()
const route = useRoute()

const infoNotice = ref('')
const successNotice = ref(
  route.query.registered === '1'
    ? typeof route.query.message === 'string' && route.query.message
      ? route.query.message
      : 'Account registered successfully. Please sign in.'
    : '',
)

const prefilledEmail = computed(() =>
  typeof route.query.email === 'string' ? route.query.email : '',
)

const metrics = [
  { label: 'Blended ROAS', value: '4.8x', delta: '+18.4%' },
  { label: 'Active Campaigns', value: '128', delta: '+12 live' },
  { label: 'Avg. CTR', value: '3.92%', delta: '+0.64%' },
]

function handleLoginSuccess() {
  const redirectPath = typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard'
  router.push(redirectPath)
}

function handleForgotPassword(email) {
  infoNotice.value = email
    ? `Contact your AdPilot workspace administrator to reset the password for ${email}.`
    : 'Enter your work email or contact your AdPilot workspace administrator for a password reset.'
}
</script>

<template>
  <main class="grid min-h-screen grid-cols-1 bg-slate-50 lg:grid-cols-12">
    <!-- Left Brand & Telemetry Panel -->
    <section
      class="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:col-span-6 lg:flex lg:flex-col lg:justify-between xl:col-span-7 xl:p-16"
    >
      <!-- Ambient Background Gradients -->
      <div class="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-indigo-600/30 blur-3xl" />
      <div class="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl" />
      <div
        class="pointer-events-none absolute inset-0 opacity-[0.07]"
        style="
          background-image: radial-gradient(#ffffff 1px, transparent 1px);
          background-size: 24px 24px;
        "
      />

      <!-- Top Brand Mark -->
      <div class="relative z-10 flex items-center gap-3">
        <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-white shadow-lg shadow-indigo-500/30">
          <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </div>
        <div>
          <span class="text-xl font-bold tracking-tight text-white">AdPilot</span>
          <span class="ml-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-indigo-200 uppercase">
            Dashboard
          </span>
        </div>
      </div>

      <!-- Center Hero & Live Campaign Snapshot -->
      <div class="relative z-10 my-auto max-w-xl py-10">
        <p class="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-cyan-300">
          <span class="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Real-time Ad Operations Cockpit
        </p>
        <h2 class="text-4xl font-bold leading-tight tracking-tight text-white xl:text-5xl">
          Command every campaign with clarity and speed.
        </h2>
        <p class="mt-4 text-base leading-relaxed text-slate-300">
          Monitor cross-channel ad spend, automate pacing rules, and optimize return on ad spend from one unified workspace.
        </p>

        <!-- Preview KPI Strip -->
        <div class="mt-9 grid grid-cols-3 gap-4">
          <div
            v-for="metric in metrics"
            :key="metric.label"
            class="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm"
          >
            <p class="text-xs font-medium text-slate-400">{{ metric.label }}</p>
            <p class="mt-2 text-2xl font-bold tracking-tight text-white">{{ metric.value }}</p>
            <p class="mt-1 text-xs font-medium text-emerald-400">{{ metric.delta }}</p>
          </div>
        </div>
      </div>

      <!-- Bottom Copyright -->
      <div class="relative z-10 flex items-center justify-between text-xs text-slate-400">
        <span>&copy; {{ new Date().getFullYear() }} AdPilot. All rights reserved.</span>
        <span>Enterprise Campaign Platform</span>
      </div>
    </section>

    <!-- Right Authentication Panel -->
    <section class="flex flex-col items-center justify-center px-6 py-12 sm:px-10 lg:col-span-6 xl:col-span-5">
      <div
        v-if="successNotice"
        role="status"
        class="mb-4 flex w-full max-w-md items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800"
      >
        <span>{{ successNotice }}</span>
        <button
          type="button"
          class="shrink-0 font-semibold text-emerald-700 hover:text-emerald-900"
          @click="successNotice = ''"
        >
          Dismiss
        </button>
      </div>

      <div
        v-if="infoNotice"
        class="mb-4 flex w-full max-w-md items-start justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs text-indigo-800"
      >
        <span>{{ infoNotice }}</span>
        <button
          type="button"
          class="shrink-0 font-semibold text-indigo-600 hover:text-indigo-800"
          @click="infoNotice = ''"
        >
          Dismiss
        </button>
      </div>

      <Login
        :initial-email="prefilledEmail"
        @login-success="handleLoginSuccess"
        @forgot-password="handleForgotPassword"
      />
    </section>
  </main>
</template>
