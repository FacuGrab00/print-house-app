<script setup lang="ts">
import { channelLabels, getCustomer, orders, orderStatuses } from '~/data/admin'

definePageMeta({ layout: 'admin', title: 'Pedidos' })
useSeoMeta({ title: 'Pedidos · Panel' })

const view = ref<'tablero' | 'lista'>('tablero')
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center gap-3">
      <div class="inline-flex rounded-xl bg-white p-1 ring-1 ring-black/5">
        <button
          v-for="option in (['tablero', 'lista'] as const)"
          :key="option"
          type="button"
          class="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium capitalize transition"
          :class="view === option ? 'bg-ph-ink text-white' : 'text-neutral-600 hover:bg-neutral-100'"
          @click="view = option"
        >
          <Icon :name="option === 'tablero' ? 'lucide:columns-3' : 'lucide:list'" />
          {{ option }}
        </button>
      </div>

      <select class="h-11 rounded-xl border-0 bg-white px-3 text-sm ring-1 ring-black/5 outline-none" aria-label="Filtrar por canal">
        <option>Todos los canales</option>
        <option v-for="channel in channelLabels" :key="channel.label">
          {{ channel.label }}
        </option>
      </select>
      <select class="h-11 rounded-xl border-0 bg-white px-3 text-sm ring-1 ring-black/5 outline-none" aria-label="Filtrar por pago">
        <option>Cualquier pago</option>
        <option>Sin pago</option>
        <option>Con seña</option>
        <option>Pagado</option>
      </select>

      <p class="ml-auto text-sm text-neutral-500">
        {{ orders.length }} pedidos
      </p>
    </div>

    <!-- Tablero -->
    <div v-if="view === 'tablero'" class="-mx-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6">
      <div class="flex gap-4">
        <section
          v-for="status in orderStatuses"
          :key="status.id"
          class="flex w-72 shrink-0 flex-col rounded-2xl bg-neutral-200/50 p-3"
        >
          <header class="flex items-center gap-2 px-1 pb-3">
            <span class="size-2.5 rounded-full" :class="status.dot" />
            <h2 class="text-sm font-semibold">
              {{ status.label }}
            </h2>
            <span class="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-neutral-600">
              {{ orders.filter(order => order.status === status.id).length }}
            </span>
            <button type="button" class="ml-auto text-neutral-400 hover:text-ph-ink" :aria-label="`Agregar pedido en ${status.label}`">
              <Icon name="lucide:plus" />
            </button>
          </header>
          <div class="space-y-3">
            <AdminOrderCard
              v-for="order in orders.filter(item => item.status === status.id)"
              :key="order.id"
              :order="order"
            />
            <p
              v-if="!orders.some(order => order.status === status.id)"
              class="rounded-xl border-2 border-dashed border-neutral-300 px-4 py-8 text-center text-sm text-neutral-400"
            >
              Sin pedidos
            </p>
          </div>
        </section>
      </div>
    </div>

    <!-- Lista -->
    <AdminPanel v-else flush>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="text-left text-xs text-neutral-500">
            <tr class="border-b border-black/5">
              <th class="px-5 py-3 font-medium">
                Pedido
              </th>
              <th class="px-5 py-3 font-medium">
                Cliente
              </th>
              <th class="px-5 py-3 font-medium">
                Productos
              </th>
              <th class="px-5 py-3 font-medium">
                Estado
              </th>
              <th class="px-5 py-3 font-medium">
                Entrega
              </th>
              <th class="px-5 py-3 font-medium">
                Canal
              </th>
              <th class="px-5 py-3 text-right font-medium">
                Total
              </th>
              <th class="px-5 py-3 text-right font-medium">
                Saldo
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="order in orders" :key="order.id" class="border-b border-black/5 last:border-0 hover:bg-neutral-50">
              <td class="px-5 py-3.5">
                <NuxtLink :to="`/admin/pedidos/${order.id}`" class="font-medium hover:text-ph-magenta">
                  {{ order.id }}
                </NuxtLink>
                <span class="block text-xs text-neutral-400">{{ formatDate(order.createdAt) }}</span>
              </td>
              <td class="px-5 py-3.5 whitespace-nowrap">
                {{ getCustomer(order.customerId).name }}
              </td>
              <td class="max-w-64 truncate px-5 py-3.5 text-neutral-600">
                {{ order.items.map(item => `${item.quantity} × ${item.product}`).join(', ') }}
              </td>
              <td class="px-5 py-3.5">
                <AdminStatusBadge :status="order.status" />
              </td>
              <td class="px-5 py-3.5">
                <AdminDueDate :date="order.dueDate" :done="order.status === 'entregado'" />
              </td>
              <td class="px-5 py-3.5 text-neutral-600">
                <span class="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Icon :name="channelLabels[order.channel].icon" />
                  {{ channelLabels[order.channel].label }}
                </span>
              </td>
              <td class="px-5 py-3.5 text-right font-medium tabular-nums">
                {{ formatPrice(order.total) }}
              </td>
              <td class="px-5 py-3.5 text-right">
                <span class="block tabular-nums">{{ formatPrice(order.total - order.paid) }}</span>
                <AdminPaymentBadge :total="order.total" :paid="order.paid" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </AdminPanel>
  </div>
</template>
