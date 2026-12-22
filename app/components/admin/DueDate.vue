<script setup lang="ts">
const props = defineProps<{ fecha: string | null, cerrado?: boolean }>()

// Se calcula en horario de Argentina para que el servidor y el navegador
// coincidan y no haya parpadeo al hidratar.
const hoy = hoyISO()

const state = computed(() => {
  if (!props.fecha) return { label: 'Sin fecha', class: 'text-neutral-400' }
  if (props.cerrado) return { label: formatDate(props.fecha), class: 'text-neutral-500' }
  if (props.fecha < hoy) return { label: `Atrasado · ${formatDate(props.fecha)}`, class: 'text-rose-700 font-medium' }
  if (props.fecha === hoy) return { label: 'Entrega hoy', class: 'text-amber-700 font-medium' }
  return { label: formatDate(props.fecha), class: 'text-neutral-600' }
})
</script>

<template>
  <span class="inline-flex items-center gap-1 text-xs whitespace-nowrap" :class="state.class">
    <Icon name="lucide:calendar" />
    {{ state.label }}
  </span>
</template>
