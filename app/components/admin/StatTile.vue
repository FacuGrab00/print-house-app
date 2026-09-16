<script setup lang="ts">
defineProps<{ label: string, value: string, hint: string, icon: string }>()
</script>

<template>
  <div class="rounded-2xl bg-white p-5 ring-1 ring-black/5">
    <div class="flex items-center justify-between">
      <p class="text-sm text-neutral-500">
        {{ label }}
      </p>
      <span class="flex size-9 items-center justify-center rounded-xl bg-neutral-100 text-lg text-neutral-600">
        <Icon :name="icon" />
      </span>
    </div>
    <p class="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
      {{ value }}
    </p>
    <p class="mt-1 text-xs text-neutral-500">
      {{ hint }}
    </p>
  </div>
</template>
