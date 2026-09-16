<script setup lang="ts">
import { channelLabels, getCustomer, orders, orderStatuses, orderTimeline } from '~/data/admin'

definePageMeta({ layout: 'admin', title: 'Detalle del pedido' })

const route = useRoute()
const order = orders.find(item => item.id === route.params.id)
if (!order) {
  throw createError({ statusCode: 404, statusMessage: 'Pedido no encontrado', fatal: true })
}

useSeoMeta({ title: `${order.id} · Panel` })

const customer = getCustomer(order.customerId)
const balance = order.total - order.paid
const paidPercent = Math.round((order.paid / order.total) * 100)
const whatsappNumber = customer.phone.replace(/\D/g, '')
</script>

<template>
  <div v-if="order" class="space-y-6">
    <div class="flex flex-wrap items-start gap-4">
      <div>
        <NuxtLink to="/admin/pedidos" class="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-ph-ink">
          <Icon name="lucide:arrow-left" /> Pedidos
        </NuxtLink>
        <div class="mt-2 flex flex-wrap items-center gap-3">
          <h2 class="text-2xl font-semibold">
            Pedido {{ order.id }}
          </h2>
          <AdminStatusBadge :status="order.status" />
        </div>
        <p class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-neutral-500">
          <span>Creado el {{ formatDate(order.createdAt) }}</span>
          <span class="inline-flex items-center gap-1">
            <Icon :name="channelLabels[order.channel].icon" /> {{ channelLabels[order.channel].label }}
          </span>
        </p>
      </div>

      <div class="ml-auto flex flex-wrap items-center gap-2">
        <select
          class="h-10 rounded-xl border-0 bg-white px-3 text-sm ring-1 ring-black/5 outline-none"
          aria-label="Cambiar estado"
        >
          <option v-for="status in orderStatuses" :key="status.id" :selected="status.id === order.status">
            {{ status.label }}
          </option>
        </select>
        <a
          :href="`https://wa.me/${whatsappNumber}`"
          target="_blank"
          rel="noopener"
          class="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-medium ring-1 ring-black/5 hover:ring-black/20"
        >
          <Icon name="simple-icons:whatsapp" class="text-[#25d366]" /> Escribir
        </a>
        <button type="button" class="inline-flex size-10 items-center justify-center rounded-xl bg-white ring-1 ring-black/5 hover:ring-black/20" aria-label="Más acciones">
          <Icon name="lucide:ellipsis" />
        </button>
      </div>
    </div>

    <div class="grid gap-6 xl:grid-cols-3">
      <div class="space-y-6 xl:col-span-2">
        <AdminPanel title="Productos" flush>
          <template #actions>
            <button type="button" class="inline-flex items-center gap-1 text-sm font-medium text-neutral-500 hover:text-ph-ink">
              <Icon name="lucide:plus" /> Agregar
            </button>
          </template>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="text-left text-xs text-neutral-500">
                <tr class="border-b border-black/5">
                  <th class="px-5 py-3 font-medium">
                    Producto
                  </th>
                  <th class="px-5 py-3 text-right font-medium">
                    Cantidad
                  </th>
                  <th class="px-5 py-3 text-right font-medium">
                    Precio unit.
                  </th>
                  <th class="px-5 py-3 text-right font-medium">
                    Subtotal
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in order.items" :key="item.product" class="border-b border-black/5">
                  <td class="px-5 py-3.5">
                    <p class="font-medium">
                      {{ item.product }}
                    </p>
                    <p class="text-xs text-neutral-500">
                      {{ item.detail }}
                    </p>
                  </td>
                  <td class="px-5 py-3.5 text-right tabular-nums">
                    {{ item.quantity }}
                  </td>
                  <td class="px-5 py-3.5 text-right tabular-nums">
                    {{ formatPrice(item.unitPrice) }}
                  </td>
                  <td class="px-5 py-3.5 text-right font-medium tabular-nums">
                    {{ formatPrice(item.unitPrice * item.quantity) }}
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="3" class="px-5 py-3.5 text-right font-semibold">
                    Total
                  </td>
                  <td class="px-5 py-3.5 text-right font-semibold tabular-nums">
                    {{ formatPrice(order.total) }}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </AdminPanel>

        <AdminPanel title="Personalización">
          <p class="rounded-xl bg-ph-paper p-4 text-sm text-neutral-700">
            {{ order.notes ?? 'El cliente no dejó indicaciones.' }}
          </p>
          <h3 class="mt-5 mb-3 text-sm font-semibold">
            Archivos del cliente
          </h3>
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div
              v-for="index in order.files"
              :key="index"
              class="group relative overflow-hidden rounded-xl ring-1 ring-black/5"
            >
              <div class="flex aspect-square items-center justify-center bg-neutral-100 text-3xl text-neutral-400">
                <Icon name="lucide:image" />
              </div>
              <p class="truncate px-3 py-2 text-xs">
                archivo-{{ index }}.png
              </p>
            </div>
            <label class="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-neutral-200 text-sm text-neutral-500 hover:border-ph-cyan hover:text-ph-ink">
              <Icon name="lucide:upload" class="text-2xl" />
              Subir
              <input type="file" class="sr-only">
            </label>
          </div>
        </AdminPanel>

        <AdminPanel title="Diseño para aprobar" description="Subí la vista previa y enviásela al cliente para que la apruebe.">
          <div class="flex flex-col gap-4 sm:flex-row">
            <div class="flex aspect-[4/3] w-full shrink-0 items-center justify-center rounded-xl bg-ph-magenta-soft text-4xl text-ph-magenta sm:w-56">
              <Icon name="lucide:file-image" />
            </div>
            <div class="flex-1">
              <div class="flex items-center gap-2 rounded-xl bg-ph-yellow-soft px-4 py-3 text-sm text-amber-900">
                <Icon name="lucide:clock" />
                Versión 1 enviada · esperando respuesta del cliente
              </div>
              <ul class="mt-4 space-y-2 text-sm text-neutral-600">
                <li class="flex items-center gap-2">
                  <Icon name="lucide:check" class="text-emerald-600" /> Vista previa subida el 14 sep
                </li>
                <li class="flex items-center gap-2">
                  <Icon name="lucide:check" class="text-emerald-600" /> Link de aprobación enviado
                </li>
              </ul>
              <div class="mt-5 flex flex-wrap gap-2">
                <button type="button" class="inline-flex h-10 items-center gap-2 rounded-xl bg-ph-ink px-4 text-sm font-medium text-white hover:bg-ph-magenta">
                  <Icon name="lucide:upload" /> Subir nueva versión
                </button>
                <button type="button" class="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium ring-1 ring-black/10 hover:ring-black/30">
                  <Icon name="lucide:link" /> Copiar link
                </button>
              </div>
            </div>
          </div>
        </AdminPanel>

        <AdminPanel title="Historial">
          <ol class="relative space-y-5 border-l border-neutral-200 pl-6">
            <li v-for="event in orderTimeline" :key="event.date" class="relative">
              <span class="absolute top-0 -left-[37px] flex size-6 items-center justify-center rounded-full bg-white text-xs text-neutral-600 ring-1 ring-neutral-200">
                <Icon :name="event.icon" />
              </span>
              <p class="text-sm font-medium">
                {{ event.title }}
              </p>
              <p v-if="event.text" class="text-sm text-neutral-500">
                {{ event.text }}
              </p>
              <p class="mt-0.5 text-xs text-neutral-400">
                {{ formatDate(event.date) }} · {{ event.date.slice(11) }} hs
              </p>
            </li>
          </ol>
        </AdminPanel>
      </div>

      <div class="space-y-6">
        <AdminPanel title="Cliente">
          <div class="flex items-center gap-3">
            <AdminAvatar :name="customer.name" class="size-11" />
            <div class="min-w-0">
              <p class="truncate font-medium">
                {{ customer.name }}
              </p>
              <p class="text-xs text-neutral-500">
                {{ customer.orders }} pedidos · {{ formatPrice(customer.totalSpent) }}
              </p>
            </div>
          </div>
          <ul class="mt-4 space-y-2.5 text-sm text-neutral-600">
            <li class="flex items-center gap-2">
              <Icon name="lucide:phone" class="text-neutral-400" /> {{ customer.phone }}
            </li>
            <li v-if="customer.instagram" class="flex items-center gap-2">
              <Icon name="simple-icons:instagram" class="text-neutral-400" /> @{{ customer.instagram }}
            </li>
            <li v-if="customer.email" class="flex items-center gap-2">
              <Icon name="lucide:mail" class="text-neutral-400" /> {{ customer.email }}
            </li>
          </ul>
        </AdminPanel>

        <AdminPanel title="Pagos">
          <template #actions>
            <AdminPaymentBadge :total="order.total" :paid="order.paid" />
          </template>
          <dl class="space-y-2 text-sm">
            <div class="flex justify-between">
              <dt class="text-neutral-500">
                Total
              </dt>
              <dd class="tabular-nums">
                {{ formatPrice(order.total) }}
              </dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-neutral-500">
                Pagado
              </dt>
              <dd class="tabular-nums">
                {{ formatPrice(order.paid) }}
              </dd>
            </div>
            <div class="flex justify-between border-t border-black/5 pt-2 font-semibold">
              <dt>Saldo</dt>
              <dd class="tabular-nums">
                {{ formatPrice(balance) }}
              </dd>
            </div>
          </dl>
          <div class="mt-4 h-2 overflow-hidden rounded-full bg-neutral-100" role="progressbar" :aria-valuenow="paidPercent" aria-valuemin="0" aria-valuemax="100" aria-label="Porcentaje pagado">
            <div class="h-full rounded-full bg-emerald-500" :style="{ width: `${paidPercent}%` }" />
          </div>
          <p class="mt-1.5 text-xs text-neutral-500">
            {{ paidPercent }}% pagado
          </p>
          <ul v-if="order.paid" class="mt-4 space-y-2 border-t border-black/5 pt-4 text-sm">
            <li class="flex items-center justify-between">
              <span class="flex items-center gap-2 text-neutral-600">
                <Icon name="lucide:arrow-down-left" class="text-emerald-600" />
                Seña · Transferencia
              </span>
              <span class="tabular-nums">{{ formatPrice(order.paid) }}</span>
            </li>
          </ul>
          <button
            type="button"
            class="mt-5 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-ph-ink text-sm font-medium text-white hover:bg-ph-magenta"
          >
            <Icon name="lucide:plus" /> Registrar pago
          </button>
        </AdminPanel>

        <AdminPanel title="Entrega">
          <ul class="space-y-3 text-sm">
            <li class="flex items-center justify-between">
              <span class="text-neutral-500">Fecha</span>
              <AdminDueDate :date="order.dueDate" :done="order.status === 'entregado'" />
            </li>
            <li class="flex items-center justify-between">
              <span class="text-neutral-500">Modalidad</span>
              <span class="inline-flex items-center gap-1.5">
                <Icon :name="order.delivery === 'envio' ? 'lucide:truck' : 'lucide:store'" />
                {{ order.delivery === 'envio' ? 'Envío' : 'Retiro en el local' }}
              </span>
            </li>
          </ul>
        </AdminPanel>

        <AdminPanel title="Notas internas">
          <textarea
            rows="4"
            placeholder="Solo las ve el equipo..."
            class="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20"
          />
        </AdminPanel>
      </div>
    </div>
  </div>
</template>
