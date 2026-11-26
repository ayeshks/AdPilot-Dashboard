<script setup>
import { reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { authApi, extractApiError } from '@/services/appSetting'

const emit = defineEmits(['register-success'])

const form = reactive({
  name: '',
  email: '',
  contact: '',
  password: '',
  confirmPassword: '',
})

const fieldErrors = reactive({
  name: '',
  email: '',
  contact: '',
  password: '',
  confirmPassword: '',
})

const showPassword = ref(false)
const showConfirmPassword = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')

function validateForm() {
  fieldErrors.name = ''
  fieldErrors.email = ''
  fieldErrors.contact = ''
  fieldErrors.password = ''
  fieldErrors.confirmPassword = ''
  errorMessage.value = ''

  let valid = true
  const trimmedName = form.name.trim()
  const trimmedEmail = form.email.trim()
  const trimmedContact = form.contact.trim()

  if (!trimmedName) {
    fieldErrors.name = 'Full name is required.'
    valid = false
  } else if (trimmedName.length < 2) {
    fieldErrors.name = 'Name must be at least 2 characters.'
    valid = false
  }

  if (!trimmedEmail) {
    fieldErrors.email = 'Work email is required.'
    valid = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    fieldErrors.email = 'Enter a valid email address.'
    valid = false
  }

  if (!trimmedContact) {
    fieldErrors.contact = 'Contact number is required.'
    valid = false
  } else if (!/^\+?[0-9\s\-()]{7,20}$/.test(trimmedContact)) {
    fieldErrors.contact = 'Enter a valid phone number (e.g. +94771234567).'
    valid = false
  }

  if (!form.password) {
    fieldErrors.password = 'Password is required.'
    valid = false
  } else if (form.password.length < 6) {
    fieldErrors.password = 'Password must be at least 6 characters.'
    valid = false
  }

  if (!form.confirmPassword) {
    fieldErrors.confirmPassword = 'Please confirm your password.'
    valid = false
  } else if (form.confirmPassword !== form.password) {
    fieldErrors.confirmPassword = 'Passwords do not match.'
    valid = false
  }

  return valid
}

async function handleSubmit() {
  if (!validateForm() || isLoading.value) return

  isLoading.value = true
  errorMessage.value = ''

  try {
    const result = await authApi.register({
      name: form.name.trim(),
      email: form.email.trim(),
      contact: form.contact.trim(),
      password: form.password,
    })

    emit('register-success', {
      email: form.email.trim(),
      message: result?.userMessage || 'Account created successfully. Please sign in.',
    })
  } catch (err) {
    errorMessage.value =
      err?.code === 'ERR_NETWORK'
        ? 'Unable to reach the AdPilot server. Please verify the API connection.'
        : extractApiError(
            err?.response?.data,
            err?.message || 'Unable to create your account. Please try again.',
          )
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-slate-200/60 sm:p-10">
    <!-- Mobile Brand Header -->
    <div class="mb-7 flex items-center gap-3 lg:hidden">
      <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white shadow-md shadow-indigo-500/25">
        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
      </div>
      <div>
        <span class="text-lg font-bold tracking-tight text-slate-900">AdPilot</span>
        <p class="text-xs text-slate-500">Campaign Intelligence</p>
      </div>
    </div>

    <!-- Form Header -->
    <div class="mb-6">
      <h1 class="text-2xl font-bold tracking-tight text-slate-900">Create your AdPilot account</h1>
      <p class="mt-2 text-sm text-slate-500">
        Set up your workspace profile, then sign in to launch campaigns.
      </p>
    </div>

    <!-- Error Alert -->
    <div
      v-if="errorMessage"
      role="alert"
      class="mb-5 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
    >
      <svg class="mt-0.5 h-4 w-4 shrink-0 text-rose-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <span>{{ errorMessage }}</span>
    </div>

    <!-- Register Form -->
    <form class="space-y-4" novalidate @submit.prevent="handleSubmit">
      <!-- Name Field -->
      <div>
        <label for="register-name" class="mb-1.5 block text-sm font-medium text-slate-700">
          Full Name
        </label>
        <div class="relative">
          <span class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
            <svg class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </span>
          <input
            id="register-name"
            v-model="form.name"
            type="text"
            autocomplete="name"
            placeholder="Ayesh"
            :disabled="isLoading"
            :aria-invalid="Boolean(fieldErrors.name)"
            class="block w-full rounded-xl border bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60"
            :class="
              fieldErrors.name
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
            "
            @input="fieldErrors.name = ''"
          />
        </div>
        <p v-if="fieldErrors.name" class="mt-1 text-xs font-medium text-rose-600">
          {{ fieldErrors.name }}
        </p>
      </div>

      <!-- Email Field -->
      <div>
        <label for="register-email" class="mb-1.5 block text-sm font-medium text-slate-700">
          Work Email
        </label>
        <div class="relative">
          <span class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
            <svg class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          </span>
          <input
            id="register-email"
            v-model="form.email"
            type="email"
            autocomplete="email"
            placeholder="ayesh@example.com"
            :disabled="isLoading"
            :aria-invalid="Boolean(fieldErrors.email)"
            class="block w-full rounded-xl border bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60"
            :class="
              fieldErrors.email
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
            "
            @input="fieldErrors.email = ''"
          />
        </div>
        <p v-if="fieldErrors.email" class="mt-1 text-xs font-medium text-rose-600">
          {{ fieldErrors.email }}
        </p>
      </div>

      <!-- Contact Field -->
      <div>
        <label for="register-contact" class="mb-1.5 block text-sm font-medium text-slate-700">
          Contact Number
        </label>
        <div class="relative">
          <span class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
            <svg class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
          </span>
          <input
            id="register-contact"
            v-model="form.contact"
            type="tel"
            autocomplete="tel"
            placeholder="+94771234567"
            :disabled="isLoading"
            :aria-invalid="Boolean(fieldErrors.contact)"
            class="block w-full rounded-xl border bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60"
            :class="
              fieldErrors.contact
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
            "
            @input="fieldErrors.contact = ''"
          />
        </div>
        <p v-if="fieldErrors.contact" class="mt-1 text-xs font-medium text-rose-600">
          {{ fieldErrors.contact }}
        </p>
      </div>

      <!-- Password Field -->
      <div>
        <label for="register-password" class="mb-1.5 block text-sm font-medium text-slate-700">
          Password
        </label>
        <div class="relative">
          <span class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
            <svg class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </span>
          <input
            id="register-password"
            v-model="form.password"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="new-password"
            placeholder="Create a password"
            :disabled="isLoading"
            :aria-invalid="Boolean(fieldErrors.password)"
            class="block w-full rounded-xl border bg-slate-50/50 py-2.5 pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60"
            :class="
              fieldErrors.password
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
            "
            @input="fieldErrors.password = ''"
          />
          <button
            type="button"
            :aria-label="showPassword ? 'Hide password' : 'Show password'"
            class="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 transition hover:text-slate-600 focus:outline-none"
            @click="showPassword = !showPassword"
          >
            <svg v-if="showPassword" class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
              <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
              <line x1="1" y1="1" x2="23" y2="23" />
            </svg>
            <svg v-else class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>
        </div>
        <p v-if="fieldErrors.password" class="mt-1 text-xs font-medium text-rose-600">
          {{ fieldErrors.password }}
        </p>
      </div>

      <!-- Confirm Password Field -->
      <div>
        <label for="register-confirm-password" class="mb-1.5 block text-sm font-medium text-slate-700">
          Confirm Password
        </label>
        <div class="relative">
          <span class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
            <svg class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </span>
          <input
            id="register-confirm-password"
            v-model="form.confirmPassword"
            :type="showConfirmPassword ? 'text' : 'password'"
            autocomplete="new-password"
            placeholder="Re-enter your password"
            :disabled="isLoading"
            :aria-invalid="Boolean(fieldErrors.confirmPassword)"
            class="block w-full rounded-xl border bg-slate-50/50 py-2.5 pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60"
            :class="
              fieldErrors.confirmPassword
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
            "
            @input="fieldErrors.confirmPassword = ''"
          />
          <button
            type="button"
            :aria-label="showConfirmPassword ? 'Hide password' : 'Show password'"
            class="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 transition hover:text-slate-600 focus:outline-none"
            @click="showConfirmPassword = !showConfirmPassword"
          >
            <svg v-if="showConfirmPassword" class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
              <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
              <line x1="1" y1="1" x2="23" y2="23" />
            </svg>
            <svg v-else class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>
        </div>
        <p v-if="fieldErrors.confirmPassword" class="mt-1 text-xs font-medium text-rose-600">
          {{ fieldErrors.confirmPassword }}
        </p>
      </div>

      <!-- Submit Button -->
      <button
        type="submit"
        :disabled="isLoading"
        class="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
      >
        <svg
          v-if="isLoading"
          class="h-4 w-4 animate-spin text-white"
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
        <span>{{ isLoading ? 'Creating account...' : 'Create account' }}</span>
      </button>
    </form>

    <!-- Login Redirect Link -->
    <div class="mt-6 border-t border-slate-100 pt-5 text-center">
      <p class="text-sm text-slate-600">
        Already have an account?
        <RouterLink
          to="/login"
          class="font-semibold text-indigo-600 transition hover:text-indigo-500 hover:underline"
        >
          Sign in
        </RouterLink>
      </p>
    </div>
  </div>
</template>
