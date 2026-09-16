<script setup lang="ts">
import { getStatus, type OrderStatus } from '~/data/admin'

const props = defineProps<{ status: OrderStatus }>()
const info = computed(() => getStatus(props.status))
</script>

<template>
  <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap" :class="info.badge">
    <span class="size-1.5 rounded-full" :class="info.dot" />
    {{ info.label }}
  </span>
</template>
