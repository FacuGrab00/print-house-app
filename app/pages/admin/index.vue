<script setup lang="ts">
import { estadosPedido } from '~/data/panel'

definePageMeta({ layout: 'admin', title: 'Resumen' })
useSeoMeta({ title: 'Resumen · Panel' })

const user = useUsuarioPanel()

const { data: resumen, pending: cargandoResumen, error: errorResumen } = useResumen()

// Últimos pedidos cargados, para la tabla de la derecha
const { data: recientes } = await useFetch('/api/admin/pedidos', {
  key: 'panel-pedidos-recientes',
  query: { porPagina: 6, orden: 'recientes' },
})

const stats = computed(() => {
  const datos = resumen.value
  if (!datos) return []
  return [
    {
      label: 'Pedidos activos',
      value: String(datos.pedidosActivos),
      hint: `${datos.pedidosPorEstado.nuevo ?? 0} nuevos sin revisar`,
      icon: 'lucide:package',
    },
    {
      label: 'Entregas esta semana',
      value: String(datos.entregasSemana),
      hint: datos.atrasados ? `${datos.atrasados} atrasados` : `${datos.entregasHoy} para hoy`,
      icon: 'lucide:calendar-clock',
    },
    {
      label: 'Saldo por cobrar',
      value: formatPrice(datos.saldoPorCobrar),
      hint: 'De pedidos activos',
      icon: 'lucide:wallet',
    },
    {
      label: 'Ventas del mes',
      value: formatPrice(datos.ventasMes),
      hint: `${datos.pedidosMes} ${datos.pedidosMes === 1 ? 'pedido' : 'pedidos'}`,
      icon: 'lucide:trending-up',
    },
  ]
})
</script>

<template>
  <div class="space-y-6">
    <div>
      <p class="text-sm text-neutral-500 first-letter:uppercase">
        {{ resumen ? formatDate(resumen.hoy, true) : '' }}
      </p>
      <h2 class="mt-1 text-2xl font-semibold">
        ¡Hola{{ user ? `, ${user.nombre.split(' ')[0]}` : '' }}! 👋 Esto es lo que pasa hoy
      </h2>
    </div>

    <AdminErrorState v-if="errorResumen" :error="errorResumen" />

    <template v-else>
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <template v-if="cargandoResumen && !resumen">
          <div v-for="index in 4" :key="index" class="h-32 animate-pulse rounded-2xl bg-white ring-1 ring-black/5" />
        </template>
        <AdminStatTile v-for="stat in stats" v-else :key="stat.label" v-bind="stat" />
      </div>

      <AdminPanel title="Pedidos por estado">
        <template #actions>
          <NuxtLink to="/admin/pedidos" class="text-sm font-medium text-neutral-500 hover:text-ph-ink">
            Ver tablero
          </NuxtLink>
        </template>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-7">
          <NuxtLink
            v-for="estado in estadosPedido"
            :key="estado.id"
            :to="{ path: '/admin/pedidos', query: { estado: estado.id, vista: 'lista' } }"
            class="rounded-xl border border-black/5 p-4 transition hover:border-black/20"
          >
            <span class="flex items-center gap-2 text-xs text-neutral-500">
              <span class="size-2 shrink-0 rounded-full" :class="estado.dot" />
              <span class="truncate">{{ estado.label }}</span>
            </span>
            <span class="mt-2 block text-2xl font-semibold tabular-nums">
              {{ resumen?.pedidosPorEstado[estado.id] ?? 0 }}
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
                <tr v-for="pedido in recientes?.datos" :key="pedido.id" class="border-b border-black/5 last:border-0 hover:bg-neutral-50">
                  <td class="px-5 py-3">
                    <NuxtLink :to="`/admin/pedidos/${pedido.codigo}`" class="font-medium hover:text-ph-magenta">
                      {{ pedido.codigo }}
                    </NuxtLink>
                  </td>
                  <td class="px-5 py-3 whitespace-nowrap">
                    {{ pedido.cliente.nombre }}
                  </td>
                  <td class="px-5 py-3">
                    <AdminStatusBadge :estado="pedido.estado" />
                  </td>
                  <td class="px-5 py-3">
                    <AdminDueDate :fecha="pedido.fechaEntrega" :cerrado="pedido.estado === 'entregado' || pedido.estado === 'cancelado'" />
                  </td>
                  <td class="px-5 py-3 text-right">
                    <span class="block font-medium tabular-nums">{{ formatPrice(pedido.total) }}</span>
                    <AdminPaymentBadge :total="pedido.total" :pagado="pedido.pagado" />
                  </td>
                </tr>
                <tr v-if="recientes && !recientes.datos.length">
                  <td colspan="5" class="px-5 py-10 text-center text-sm text-neutral-500">
                    Todavía no hay pedidos cargados.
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
            <li v-for="pedido in resumen?.proximasEntregas" :key="pedido.id" class="border-b border-black/5 last:border-0">
              <NuxtLink :to="`/admin/pedidos/${pedido.codigo}`" class="flex items-start gap-3 px-5 py-3.5 hover:bg-neutral-50">
                <div
                  class="flex w-12 shrink-0 flex-col items-center rounded-lg py-1.5"
                  :class="pedido.fechaEntrega && resumen && pedido.fechaEntrega <= resumen.hoy ? 'bg-rose-50 text-rose-700' : 'bg-neutral-100 text-neutral-700'"
                >
                  <span class="text-[10px] uppercase">{{ formatDate(pedido.fechaEntrega!).split(' ')[1] }}</span>
                  <span class="text-lg leading-none font-semibold">{{ formatDate(pedido.fechaEntrega!).split(' ')[0] }}</span>
                </div>
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-medium">
                    {{ pedido.cliente.nombre }}
                  </p>
                  <p class="truncate text-xs text-neutral-500">
                    {{ formatPrice(pedido.total) }} · saldo {{ formatPrice(pedido.saldo) }}
                  </p>
                  <AdminStatusBadge :estado="pedido.estado" class="mt-1.5" />
                </div>
              </NuxtLink>
            </li>
            <li v-if="resumen && !resumen.proximasEntregas.length" class="px-5 py-10 text-center text-sm text-neutral-500">
              No hay entregas con fecha agendada.
            </li>
          </ul>
        </AdminPanel>
      </div>
    </template>
  </div>
</template>
