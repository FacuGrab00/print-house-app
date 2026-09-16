<script setup lang="ts">
import { getCustomer, getStatus, orders, TODAY } from '~/data/admin'

definePageMeta({ layout: 'admin', title: 'Calendario' })
useSeoMeta({ title: 'Calendario · Panel' })

const weekdays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

// Septiembre 2026, semanas de lunes a domingo
const year = 2026
const month = 8
const firstWeekday = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7
const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7

const cells = Array.from({ length: totalCells }, (_, index) => {
  const date = new Date(Date.UTC(year, month, index - firstWeekday + 1))
  const iso = date.toISOString().slice(0, 10)
  return {
    iso,
    day: date.getUTCDate(),
    inMonth: date.getUTCMonth() === month,
    orders: orders.filter(order => order.dueDate === iso),
  }
})
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center gap-3">
      <div class="flex items-center gap-1">
        <button type="button" class="inline-flex size-10 items-center justify-center rounded-xl bg-white ring-1 ring-black/5 hover:ring-black/20" aria-label="Mes anterior">
          <Icon name="lucide:chevron-left" />
        </button>
        <button type="button" class="inline-flex size-10 items-center justify-center rounded-xl bg-white ring-1 ring-black/5 hover:ring-black/20" aria-label="Mes siguiente">
          <Icon name="lucide:chevron-right" />
        </button>
      </div>
      <h2 class="text-xl font-semibold">
        Septiembre 2026
      </h2>
      <button type="button" class="h-10 rounded-xl bg-white px-4 text-sm font-medium ring-1 ring-black/5 hover:ring-black/20">
        Hoy
      </button>
      <div class="ml-auto inline-flex rounded-xl bg-white p-1 ring-1 ring-black/5">
        <button type="button" class="h-9 rounded-lg bg-ph-ink px-3 text-sm font-medium text-white">
          Mes
        </button>
        <button type="button" class="h-9 rounded-lg px-3 text-sm font-medium text-neutral-600 hover:bg-neutral-100">
          Semana
        </button>
      </div>
    </div>

    <div class="overflow-x-auto rounded-2xl bg-white ring-1 ring-black/5">
      <div class="min-w-[720px]">
        <div class="grid grid-cols-7 border-b border-black/5">
          <div v-for="weekday in weekdays" :key="weekday" class="px-3 py-2.5 text-xs font-medium text-neutral-500">
            {{ weekday }}
          </div>
        </div>
        <div class="grid grid-cols-7">
          <div
            v-for="cell in cells"
            :key="cell.iso"
            class="min-h-32 border-r border-b border-black/5 p-2 [&:nth-child(7n)]:border-r-0"
            :class="cell.inMonth ? '' : 'bg-neutral-50'"
          >
            <span
              class="inline-flex size-7 items-center justify-center rounded-full text-sm"
              :class="[
                cell.iso === TODAY ? 'bg-ph-magenta font-semibold text-white' : '',
                cell.inMonth ? '' : 'text-neutral-400',
              ]"
            >
              {{ cell.day }}
            </span>
            <div class="mt-1 space-y-1">
              <NuxtLink
                v-for="order in cell.orders"
                :key="order.id"
                :to="`/admin/pedidos/${order.id}`"
                class="flex items-center gap-1.5 truncate rounded-md px-1.5 py-1 text-xs hover:brightness-95"
                :class="getStatus(order.status).badge"
              >
                <span class="size-1.5 shrink-0 rounded-full" :class="getStatus(order.status).dot" />
                <span class="truncate">{{ getCustomer(order.customerId).name }}</span>
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
