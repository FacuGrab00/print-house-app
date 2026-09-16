<script setup lang="ts">
defineProps<{ name: string }>()
</script>

<template>
  <span class="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-xs font-semibold text-neutral-700">
    {{ initials(name) }}
  </span>
</template>
