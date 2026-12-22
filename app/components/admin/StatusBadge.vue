<script setup lang="ts">
import type { EstadoPedido } from '~~/server/database/schema'
import { estiloEstado } from '~/data/panel'

const props = defineProps<{ estado: EstadoPedido }>()
const info = computed(() => estiloEstado(props.estado))
</script>

<template>
  <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap" :class="info.badge">
    <span class="size-1.5 rounded-full" :class="info.dot" />
    {{ info.label }}
  </span>
</template>
