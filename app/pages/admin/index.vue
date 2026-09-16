<script setup lang="ts">
import { getCustomer, orders, orderStatuses, TODAY } from '~/data/admin'

definePageMeta({ layout: 'admin', title: 'Resumen' })
useSeoMeta({ title: 'Resumen · Panel' })

const { user } = useUserSession()

const activeOrders = orders.filter(order => order.status !== 'entregado')
const upcoming = [...activeOrders].sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 5)
const recent = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6)
const pending = activeOrders.reduce((total, order) => total + order.total - order.paid, 0)

const stats = [
  { label: 'Pedidos activos', value: String(activeOrders.length), hint: `${orders.filter(o => o.status === 'nuevo').length} nuevos sin revisar`, icon: 'lucide:package' },
  { label: 'Entregas esta semana', value: '6', hint: '2 para hoy', icon: 'lucide:calendar-clock' },
  { label: 'Saldo por cobrar', value: formatPrice(pending), hint: 'De pedidos activos', icon: 'lucide:wallet' },
  { label: 'Ventas de septiembre', value: formatPrice(1076180), hint: '11 pedidos', icon: 'lucide:trending-up' },
]
</script>

<template>
  <div class="space-y-6">
    <div>
      <p class="text-sm text-neutral-500 first-letter:uppercase">
        {{ formatDate(TODAY, true) }}
      </p>
      <h2 class="mt-1 text-2xl font-semibold">
        ¡Hola{{ user ? `, ${user.nombre.split(' ')[0]}` : '' }}! 👋 Esto es lo que pasa hoy
      </h2>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <AdminStatTile v-for="stat in stats" :key="stat.label" v-bind="stat" />
    </div>

    <AdminPanel title="Pedidos por estado">
      <template #actions>
        <NuxtLink to="/admin/pedidos" class="text-sm font-medium text-neutral-500 hover:text-ph-ink">
          Ver tablero
        </NuxtLink>
      </template>
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <NuxtLink
          v-for="status in orderStatuses"
          :key="status.id"
          to="/admin/pedidos"
          class="rounded-xl border border-black/5 p-4 transition hover:border-black/20"
        >
          <span class="flex items-center gap-2 text-xs text-neutral-500">
            <span class="size-2 rounded-full" :class="status.dot" />
            {{ status.label }}
          </span>
          <span class="mt-2 block text-2xl font-semibold tabular-nums">
            {{ orders.filter(order => order.status === status.id).length }}
          </span>
        </NuxtLink>
      </div>
    </AdminPanel>

    <div class="grid gap-6 xl:grid-cols-3">
      <AdminPanel title="Pedidos recientes" flush class="xl:col-span-2">
        <template #actions>
          <NuxtLink to="/admin/pedidos" class="text-sm font-medium text-neutral-500 hover:text-ph-ink">
            Ver todos
          </NuxtLink>
        </template>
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
                  Estado
                </th>
                <th class="px-5 py-3 font-medium">
                  Entrega
                </th>
                <th class="px-5 py-3 text-right font-medium">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in recent" :key="order.id" class="border-b border-black/5 last:border-0 hover:bg-neutral-50">
                <td class="px-5 py-3">
                  <NuxtLink :to="`/admin/pedidos/${order.id}`" class="font-medium hover:text-ph-magenta">
                    {{ order.id }}
                  </NuxtLink>
                </td>
                <td class="px-5 py-3 whitespace-nowrap">
                  {{ getCustomer(order.customerId).name }}
                </td>
                <td class="px-5 py-3">
                  <AdminStatusBadge :status="order.status" />
                </td>
                <td class="px-5 py-3">
                  <AdminDueDate :date="order.dueDate" :done="order.status === 'entregado'" />
                </td>
                <td class="px-5 py-3 text-right">
                  <span class="block font-medium tabular-nums">{{ formatPrice(order.total) }}</span>
                  <AdminPaymentBadge :total="order.total" :paid="order.paid" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </AdminPanel>

      <AdminPanel title="Próximas entregas" flush>
        <template #actions>
          <NuxtLink to="/admin/calendario" class="text-sm font-medium text-neutral-500 hover:text-ph-ink">
            Calendario
          </NuxtLink>
        </template>
        <ul>
          <li v-for="order in upcoming" :key="order.id" class="border-b border-black/5 last:border-0">
            <NuxtLink :to="`/admin/pedidos/${order.id}`" class="flex items-start gap-3 px-5 py-3.5 hover:bg-neutral-50">
              <div
                class="flex w-12 shrink-0 flex-col items-center rounded-lg py-1.5"
                :class="order.dueDate <= TODAY ? 'bg-rose-50 text-rose-700' : 'bg-neutral-100 text-neutral-700'"
              >
                <span class="text-[10px] uppercase">{{ formatDate(order.dueDate).split(' ')[1] }}</span>
                <span class="text-lg leading-none font-semibold">{{ formatDate(order.dueDate).split(' ')[0] }}</span>
              </div>
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-medium">
                  {{ getCustomer(order.customerId).name }}
                </p>
                <p class="truncate text-xs text-neutral-500">
                  {{ order.items[0]?.quantity }} × {{ order.items[0]?.product }}
                </p>
                <AdminStatusBadge :status="order.status" class="mt-1.5" />
              </div>
            </NuxtLink>
          </li>
        </ul>
      </AdminPanel>
    </div>
  </div>
</template>
