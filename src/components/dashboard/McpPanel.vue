<script setup>
import { computed, onMounted, ref } from 'vue'
import { extractApiError, getStoredUser, mcpApi } from '@/services/appSetting'
import McpTopSection from '@/components/dashboard/McpTopSection.vue'
import MetaConnectCard from '@/components/dashboard/MetaConnectCard.vue'
import ClaudeConnectTabs from '@/components/dashboard/ClaudeConnectTabs.vue'

const user = computed(() => getStoredUser())
const userId = computed(() => user.value?.userID || '')

const mcpData = ref(null)
const isLoading = ref(false)
const isGeneratingToken = ref(false)
const errorMessage = ref('')
const statusNotice = ref('')

async function loadMcpConnect({ autoCreateIfMissing = false } = {}) {
  if (!userId.value) {
    errorMessage.value = 'User ID not found in your active session. Please sign in again.'
    return
  }

  isLoading.value = true
  errorMessage.value = ''

  try {
    const response = await mcpApi.getMcpConnect(userId.value)
    mcpData.value = response?.value || null

    if (autoCreateIfMissing && !mcpData.value?.mcpUrl) {
      await handleGenerateToken({ silentNotice: true })
      return
    }

    if (response?.userMessage) {
      statusNotice.value = response.userMessage
    }
  } catch (err) {
    const status = err?.response?.status
    if (autoCreateIfMissing && status !== 401 && err?.code !== 'ERR_NETWORK') {
      await handleGenerateToken({ silentNotice: false })
      return
    }

    errorMessage.value =
      err?.code === 'ERR_NETWORK'
        ? 'Unable to reach the AdPilot server. Please verify the API connection.'
        : extractApiError(
            err?.response?.data,
            err?.message || 'Failed to load MCP connection details.',
          )
  } finally {
    isLoading.value = false
  }
}

async function handleGenerateToken({ silentNotice = false } = {}) {
  if (!userId.value || isGeneratingToken.value) return

  isGeneratingToken.value = true
  errorMessage.value = ''

  try {
    const tokenRes = await mcpApi.createAuthToken(userId.value)
    const connectRes = await mcpApi.getMcpConnect(userId.value)
    mcpData.value = connectRes?.value || null

    if (!silentNotice) {
      statusNotice.value =
        tokenRes?.userMessage ||
        connectRes?.userMessage ||
        'MCP auth token generated and connection details updated.'
    }
  } catch (err) {
    errorMessage.value =
      err?.code === 'ERR_NETWORK'
        ? 'Unable to reach the AdPilot server. Please verify the API connection.'
        : extractApiError(
            err?.response?.data,
            err?.message || 'Failed to generate MCP auth token.',
          )
  } finally {
    isGeneratingToken.value = false
  }
}

function handleMetaConnected() {
  loadMcpConnect({ autoCreateIfMissing: false })
}

onMounted(() => {
  loadMcpConnect({ autoCreateIfMissing: true })
})
</script>

<template>
  <div class="space-y-6">
    <!-- 1. MCP Top Section (authToken + /api/auth/mcp-connect + mcpUrl) -->
    <McpTopSection
      :mcp-data="mcpData"
      :user-id="userId"
      :loading="isLoading"
      :generating-token="isGeneratingToken"
      :error-message="errorMessage"
      :status-notice="statusNotice"
      @generate-token="handleGenerateToken"
      @refresh="loadMcpConnect({ autoCreateIfMissing: false })"
    />

    <!-- 2. Expandable Meta Connect Card (/api/meta/token) -->
    <MetaConnectCard
      :user-id="userId"
      :meta-info="mcpData?.meta || null"
      @connected="handleMetaConnected"
    />

    <!-- 3. Claude Quick Connect (Claude Web / Desktop / Code CLI) -->
    <ClaudeConnectTabs
      :claude-connect="mcpData?.claudeConnect || null"
      :mcp-url="mcpData?.mcpUrl || ''"
    />
  </div>
</template>
