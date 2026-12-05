<script setup>
defineProps({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  tag: {
    type: String,
    default: 'Module',
  },
})
</script>

<template>
  <div class="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-xs">
    <span class="inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
      {{ tag }}
    </span>
    <h2 class="mt-4 text-xl font-bold tracking-tight text-slate-900">{{ title }}</h2>
    <p class="mx-auto mt-2 max-w-md text-sm text-slate-500">
      {{ description }}
    </p>
  </div>
</template>
