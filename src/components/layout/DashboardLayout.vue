<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SideNavigation from '@/components/layout/SideNavigation.vue'
import TopHeader from '@/components/layout/TopHeader.vue'
import { authApi, getStoredUser } from '@/services/appSetting'

const router = useRouter()
const route = useRoute()

const sidebarCollapsed = ref(false)
const mobileSidebarOpen = ref(false)
const isLoggingOut = ref(false)
const mainScrollRef = ref(null)

const user = computed(() => getStoredUser())

const pageTitle = computed(() => route.meta?.pageTitle || 'AdPilot')
const pageSubtitle = computed(() => route.meta?.pageSubtitle || '')

watch(
  () => route.fullPath,
  () => {
    mobileSidebarOpen.value = false
    if (mainScrollRef.value) {
      mainScrollRef.value.scrollTop = 0
    }
  },
)

async function handleLogout() {
  isLoggingOut.value = true
  try {
    await authApi.logout()
  } finally {
    isLoggingOut.value = false
    router.push({ name: 'Login' })
  }
}
</script>

<template>
  <div class="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-900">
    <!-- Fixed Left Side Navigation -->
    <SideNavigation
      :collapsed="sidebarCollapsed"
      :mobile-open="mobileSidebarOpen"
      :user="user"
      :is-logging-out="isLoggingOut"
      @toggle-collapse="sidebarCollapsed = !sidebarCollapsed"
      @close-mobile="mobileSidebarOpen = false"
      @logout="handleLogout"
    />

    <!-- Right Content Shell (Header Fixed, Page Content Scrolls) -->
    <div class="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
      <TopHeader
        :title="pageTitle"
        :subtitle="pageSubtitle"
        :user="user"
        @open-mobile="mobileSidebarOpen = true"
      />

      <main
        ref="mainScrollRef"
        class="min-h-0 flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6 lg:p-8"
      >
        <div class="mx-auto max-w-6xl pb-6">
          <slot />
        </div>
      </main>
    </div>
  </div>
</template>
