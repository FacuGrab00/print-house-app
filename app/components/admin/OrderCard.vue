<script setup lang="ts">
import { channelLabels, getCustomer, type Order } from '~/data/admin'

const props = defineProps<{ order: Order }>()
const customer = computed(() => getCustomer(props.order.customerId))
const itemsCount = computed(() => props.order.items.reduce((total, item) => total + item.quantity, 0))
</script>

<template>
  <NuxtLink
    :to="`/admin/pedidos/${order.id}`"
    class="block rounded-xl bg-white p-4 shadow-[0_1px_3px_rgb(0_0_0/0.06)] ring-1 ring-black/5 transition hover:ring-ph-ink/30"
  >
    <div class="flex items-center justify-between gap-2">
      <span class="text-xs font-semibold text-neutral-500">{{ order.id }}</span>
      <Icon :name="channelLabels[order.channel].icon" class="text-neutral-400" :aria-label="channelLabels[order.channel].label" />
    </div>
    <p class="mt-2 font-medium">
      {{ customer.name }}
    </p>
    <p class="mt-1 line-clamp-2 text-sm text-neutral-500">
      {{ order.items.map(item => `${item.quantity} × ${item.product}`).join(', ') }}
    </p>
    <div class="mt-3 flex items-center justify-between gap-2">
      <AdminDueDate :date="order.dueDate" :done="order.status === 'entregado'" />
      <div class="flex items-center gap-2 text-xs text-neutral-400">
        <span v-if="order.files" class="inline-flex items-center gap-0.5"><Icon name="lucide:paperclip" />{{ order.files }}</span>
        <span class="inline-flex items-center gap-0.5"><Icon name="lucide:box" />{{ itemsCount }}</span>
      </div>
    </div>
    <div class="mt-3 flex items-center justify-between border-t border-black/5 pt-3">
      <span class="text-sm font-semibold tabular-nums">{{ formatPrice(order.total) }}</span>
      <AdminPaymentBadge :total="order.total" :paid="order.paid" />
    </div>
  </NuxtLink>
</template>
