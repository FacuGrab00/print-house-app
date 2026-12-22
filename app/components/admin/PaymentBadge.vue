<script setup lang="ts">
const props = defineProps<{ total: number, pagado: number }>()

const state = computed(() => {
  if (props.total > 0 && props.pagado >= props.total) return { label: 'Pagado', icon: 'lucide:circle-check', class: 'text-emerald-700' }
  if (props.pagado > 0) return { label: 'Con seña', icon: 'lucide:circle-dashed', class: 'text-amber-700' }
  return { label: 'Sin pago', icon: 'lucide:circle-alert', class: 'text-rose-700' }
})
</script>

<template>
  <span class="inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap" :class="state.class">
    <Icon :name="state.icon" />
    {{ state.label }}
  </span>
</template>
