<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  claudeConnect: {
    type: Object,
    default: null,
  },
  mcpUrl: {
    type: String,
    default: '',
  },
})

const activeTab = ref('claudeWeb')
const copiedKey = ref('')

const tabs = [
  { id: 'claudeWeb', label: 'Claude Web' },
  { id: 'claudeDesktop', label: 'Claude Desktop' },
  { id: 'claudeCodeCli', label: 'Claude Code CLI' },
]

const claudeWebName = computed(() => props.claudeConnect?.claudeWeb?.connectorName || 'AdPilot MCP')
const claudeWebUrl = computed(
  () => props.claudeConnect?.claudeWeb?.remoteMcpServerUrl || props.mcpUrl || '',
)

const claudeDesktopJson = computed(() => {
  const desktopConfig = props.claudeConnect?.claudeDesktop || {
    mcpServers: {
      'adpilot-mcp': {
        command: 'npx',
        args: ['-y', 'mcp-remote', props.mcpUrl || '<YOUR_MCP_URL>'],
      },
    },
  }
  return JSON.stringify(desktopConfig, null, 2)
})

const claudeCliCommand = computed(
  () =>
    props.claudeConnect?.claudeCodeCli ||
    `claude mcp add --transport http adpilot-mcp ${props.mcpUrl || '<YOUR_MCP_URL>'}`,
)

async function copyText(text, key) {
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
    copiedKey.value = key
    setTimeout(() => {
      if (copiedKey.value === key) copiedKey.value = ''
    }, 2000)
  } catch {
    copiedKey.value = ''
  }
}
</script>

<template>
  <section class="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
    <!-- Header + Tabs -->
    <div class="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h3 class="text-base font-bold text-slate-900">Claude Quick Connect</h3>
        <p class="mt-1 text-xs text-slate-500">
          Choose how you want to connect your AdPilot MCP server to Claude.
        </p>
      </div>

      <div class="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          class="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition"
          :class="
            activeTab === tab.id
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          "
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <!-- Tab 1: Claude Web -->
    <div v-if="activeTab === 'claudeWeb'" class="mt-5 space-y-4">
      <div class="grid grid-cols-1 gap-4 md:grid-cols-12">
        <div class="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-4 md:col-span-4">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              Connector Name
            </span>
            <button
              type="button"
              class="cursor-pointer text-xs font-semibold text-indigo-600 hover:text-indigo-500"
              @click="copyText(claudeWebName, 'web-name')"
            >
              {{ copiedKey === 'web-name' ? 'Copied' : 'Copy' }}
            </button>
          </div>
          <p class="mt-2 truncate font-mono text-sm font-semibold text-slate-900">
            {{ claudeWebName }}
          </p>
        </div>

        <div class="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-4 md:col-span-8">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              Remote MCP Server URL
            </span>
            <button
              type="button"
              :disabled="!claudeWebUrl"
              class="cursor-pointer text-xs font-semibold text-indigo-600 hover:text-indigo-500 disabled:opacity-40"
              @click="copyText(claudeWebUrl, 'web-url')"
            >
              {{ copiedKey === 'web-url' ? 'Copied' : 'Copy URL' }}
            </button>
          </div>
          <div class="mt-2 overflow-x-auto">
            <code class="block whitespace-nowrap font-mono text-xs font-medium text-indigo-700">
              {{ claudeWebUrl || 'Generate an MCP Auth Token above to populate this URL.' }}
            </code>
          </div>
        </div>
      </div>

      <p class="text-xs text-slate-500">
        In Claude Web, open <span class="font-medium text-slate-700">Settings → Connectors → Add custom connector</span> and paste the name and remote server URL above.
      </p>
    </div>

    <!-- Tab 2: Claude Desktop -->
    <div v-else-if="activeTab === 'claudeDesktop'" class="mt-5 space-y-3">
      <div class="flex items-center justify-between gap-3">
        <p class="text-xs text-slate-500">
          Add this block to your <code class="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">claude_desktop_config.json</code> file.
        </p>
        <button
          type="button"
          class="shrink-0 cursor-pointer rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
          @click="copyText(claudeDesktopJson, 'desktop-json')"
        >
          {{ copiedKey === 'desktop-json' ? 'Copied JSON' : 'Copy JSON' }}
        </button>
      </div>

      <pre
        class="max-w-full overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100"
      ><code>{{ claudeDesktopJson }}</code></pre>
    </div>

    <!-- Tab 3: Claude Code CLI -->
    <div v-else class="mt-5 space-y-3">
      <div class="flex items-center justify-between gap-3">
        <p class="text-xs text-slate-500">
          Run this command in your terminal to register AdPilot MCP in Claude Code.
        </p>
        <button
          type="button"
          class="shrink-0 cursor-pointer rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
          @click="copyText(claudeCliCommand, 'cli-cmd')"
        >
          {{ copiedKey === 'cli-cmd' ? 'Copied Command' : 'Copy Command' }}
        </button>
      </div>

      <pre
        class="max-w-full overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-emerald-300"
      ><code>{{ claudeCliCommand }}</code></pre>
    </div>
  </section>
</template>
