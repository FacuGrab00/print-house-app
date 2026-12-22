<script setup lang="ts">
import type { PedidoLista } from '~/types/panel'
import { canalesPedido } from '~/data/panel'

const props = defineProps<{ pedido: PedidoLista }>()

const unidades = computed(() => props.pedido.items.reduce((total, item) => total + item.cantidad, 0))
const cerrado = computed(() => props.pedido.estado === 'entregado' || props.pedido.estado === 'cancelado')
</script>

<template>
  <NuxtLink
    :to="`/admin/pedidos/${pedido.codigo}`"
    class="block rounded-xl bg-white p-4 shadow-[0_1px_3px_rgb(0_0_0/0.06)] ring-1 ring-black/5 transition hover:ring-ph-ink/30"
  >
    <div class="flex items-center justify-between gap-2">
      <span class="text-xs font-semibold text-neutral-500">{{ pedido.codigo }}</span>
      <Icon :name="canalesPedido[pedido.canal].icon" class="text-neutral-400" :aria-label="canalesPedido[pedido.canal].label" />
    </div>
    <p class="mt-2 font-medium">
      {{ pedido.cliente.nombre }}
    </p>
    <p class="mt-1 line-clamp-2 text-sm text-neutral-500">
      {{ pedido.items.map(item => `${item.cantidad} × ${item.nombreProducto}`).join(', ') }}
    </p>
    <div class="mt-3 flex items-center justify-between gap-2">
      <AdminDueDate :fecha="pedido.fechaEntrega" :cerrado="cerrado" />
      <span class="inline-flex items-center gap-0.5 text-xs text-neutral-400">
        <Icon name="lucide:box" />{{ unidades }}
      </span>
    </div>
    <div class="mt-3 flex items-center justify-between border-t border-black/5 pt-3">
      <span class="text-sm font-semibold tabular-nums">{{ formatPrice(pedido.total) }}</span>
      <AdminPaymentBadge :total="pedido.total" :pagado="pedido.pagado" />
    </div>
  </NuxtLink>
</template>
