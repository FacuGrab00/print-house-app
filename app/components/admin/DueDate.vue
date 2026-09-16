<script setup lang="ts">
import { TODAY } from '~/data/admin'

const props = defineProps<{ date: string, done?: boolean }>()

const state = computed(() => {
  if (props.done) return { label: formatDate(props.date), class: 'text-neutral-500' }
  if (props.date < TODAY) return { label: `Atrasado · ${formatDate(props.date)}`, class: 'text-rose-700 font-medium' }
  if (props.date === TODAY) return { label: 'Entrega hoy', class: 'text-amber-700 font-medium' }
  return { label: formatDate(props.date), class: 'text-neutral-600' }
})
</script>

<template>
  <span class="inline-flex items-center gap-1 text-xs whitespace-nowrap" :class="state.class">
    <Icon name="lucide:calendar" />
    {{ state.label }}
  </span>
</template>
