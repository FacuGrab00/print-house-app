<script setup lang="ts">
import type { EstadoPedido } from '~~/server/database/schema'
import { canalesPedido, estadosPedido } from '~/data/panel'

// El tablero ocupa el alto de la ventana: cada columna se desplaza por su cuenta
// y la página solo tiene el desplazamiento horizontal del tablero.
definePageMeta({ layout: 'admin', title: 'Pedidos', altoCompleto: true })
useSeoMeta({ title: 'Pedidos · Panel' })

const route = useRoute()
const router = useRouter()

// En el tablero se traen todas las columnas de una; la lista pagina de a 25.
const POR_PAGINA_TABLERO = 100
const POR_PAGINA_LISTA = 25

const vista = computed(() => route.query.vista === 'lista' ? 'lista' : 'tablero')
const pagina = computed(() => Math.max(1, Number(route.query.pagina) || 1))

function texto(clave: string) {
  const valor = route.query[clave]
  return typeof valor === 'string' && valor ? valor : undefined
}

const consulta = computed(() => ({
  q: texto('q'),
  estado: texto('estado'),
  canal: texto('canal'),
  pago: texto('pago'),
  porPagina: vista.value === 'tablero' ? POR_PAGINA_TABLERO : POR_PAGINA_LISTA,
  pagina: vista.value === 'tablero' ? 1 : pagina.value,
}))

const { data, pending, error } = await useFetch('/api/admin/pedidos', {
  key: 'panel-pedidos',
  query: consulta,
})

function filtrar(cambios: Record<string, string | undefined>) {
  // Cualquier cambio de filtro vuelve a la primera página
  return router.replace({ query: combinarQuery(route.query, { ...cambios, pagina: undefined }) })
}

const pedidos = computed(() => data.value?.datos ?? [])
const total = computed(() => data.value?.total ?? 0)
const totalPaginas = computed(() => Math.max(1, Math.ceil(total.value / POR_PAGINA_LISTA)))

function pedidosDe(estado: EstadoPedido) {
  return pedidos.value.filter(pedido => pedido.estado === estado)
}

// El tablero trae hasta 100 pedidos: si hay más, conviene filtrar o usar la lista
const tableroIncompleto = computed(() => vista.value === 'tablero' && total.value > POR_PAGINA_TABLERO)

function cerrado(estado: EstadoPedido) {
  return estado === 'entregado' || estado === 'cancelado'
}
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col gap-5">
    <div class="flex flex-wrap items-center gap-3">
      <div class="inline-flex rounded-xl bg-white p-1 ring-1 ring-black/5">
        <button
          v-for="opcion in (['tablero', 'lista'] as const)"
          :key="opcion"
          type="button"
          class="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium capitalize transition"
          :class="vista === opcion ? 'bg-ph-ink text-white' : 'text-neutral-600 hover:bg-neutral-100'"
          @click="filtrar({ vista: opcion === 'tablero' ? undefined : opcion })"
        >
          <Icon :name="opcion === 'tablero' ? 'lucide:columns-3' : 'lucide:list'" />
          {{ opcion }}
        </button>
      </div>

      <select
        class="h-11 rounded-xl border-0 bg-white px-3 text-sm ring-1 ring-black/5 outline-none"
        aria-label="Filtrar por canal"
        :value="route.query.canal ?? ''"
        @change="filtrar({ canal: ($event.target as HTMLSelectElement).value || undefined })"
      >
        <option value="">
          Todos los canales
        </option>
        <option v-for="(canal, id) in canalesPedido" :key="id" :value="id">
          {{ canal.label }}
        </option>
      </select>

      <select
        class="h-11 rounded-xl border-0 bg-white px-3 text-sm ring-1 ring-black/5 outline-none"
        aria-label="Filtrar por pago"
        :value="route.query.pago ?? ''"
        @change="filtrar({ pago: ($event.target as HTMLSelectElement).value || undefined })"
      >
        <option value="">
          Cualquier pago
        </option>
        <option value="sin_pago">
          Sin pago
        </option>
        <option value="con_sena">
          Con seña
        </option>
        <option value="pagado">
          Pagado
        </option>
      </select>

      <select
        v-if="vista === 'lista'"
        class="h-11 rounded-xl border-0 bg-white px-3 text-sm ring-1 ring-black/5 outline-none"
        aria-label="Filtrar por estado"
        :value="route.query.estado ?? ''"
        @change="filtrar({ estado: ($event.target as HTMLSelectElement).value || undefined })"
      >
        <option value="">
          Todos los estados
        </option>
        <option v-for="estado in estadosPedido" :key="estado.id" :value="estado.id">
          {{ estado.label }}
        </option>
      </select>

      <p class="ml-auto flex items-center gap-3 text-sm text-neutral-500">
        <span v-if="pending" class="inline-flex items-center gap-1.5">
          <Icon name="lucide:loader-circle" class="animate-spin" /> Cargando
        </span>
        <span>{{ total }} {{ total === 1 ? 'pedido' : 'pedidos' }}</span>
      </p>
    </div>

    <div v-if="route.query.q" class="flex items-center gap-2 text-sm text-neutral-600">
      <span>Resultados para “<strong>{{ route.query.q }}</strong>”</span>
      <button type="button" class="inline-flex items-center gap-1 text-neutral-500 hover:text-ph-ink" @click="filtrar({ q: undefined })">
        <Icon name="lucide:x" /> Limpiar
      </button>
    </div>

    <AdminErrorState v-if="error" :error="error" />

    <template v-else>
      <p v-if="tableroIncompleto" class="flex items-center gap-2 rounded-xl bg-ph-yellow-soft px-4 py-3 text-sm text-amber-900">
        <Icon name="lucide:info" />
        El tablero muestra los {{ POR_PAGINA_TABLERO }} pedidos más recientes de {{ total }}. Usá la lista o filtrá para ver el resto.
      </p>

      <!-- Tablero -->
      <!-- El contenedor llega a los bordes de la pantalla (márgenes negativos) y el
           aire va adentro, como padding: así la barra de desplazamiento queda
           pegada al borde pero las columnas no se pegan a él -->
      <div v-if="vista === 'tablero'" class="-mx-4 -mb-4 flex min-h-0 flex-1 gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:-mb-6 sm:px-6 sm:pb-6">
        <section
          v-for="estado in estadosPedido"
          :key="estado.id"
          class="flex w-72 shrink-0 flex-col rounded-2xl bg-neutral-200/50 p-3"
        >
          <header class="flex shrink-0 items-center gap-2 px-1 pb-3">
            <span class="size-2.5 rounded-full" :class="estado.dot" />
            <h2 class="text-sm font-semibold">
              {{ estado.label }}
            </h2>
            <span class="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-neutral-600">
              {{ pedidosDe(estado.id).length }}
            </span>
            <NuxtLink
              to="/admin/pedidos/nuevo"
              class="ml-auto text-neutral-400 hover:text-ph-ink"
              :aria-label="`Agregar pedido en ${estado.label}`"
            >
              <Icon name="lucide:plus" />
            </NuxtLink>
          </header>

          <!-- Cada columna se desplaza sola; el padding deja aire para la sombra -->
          <div class="-mx-1 min-h-0 flex-1 space-y-3 overflow-y-auto px-1 pb-1">
            <AdminOrderCard
              v-for="pedido in pedidosDe(estado.id)"
              :key="pedido.id"
              :pedido="pedido"
            />
            <p
              v-if="!pedidosDe(estado.id).length"
              class="rounded-xl border-2 border-dashed border-neutral-300 px-4 py-8 text-center text-sm text-neutral-400"
            >
              Sin pedidos
            </p>
          </div>
        </section>
      </div>

      <!-- Lista -->
      <AdminPanel v-else flush alto class="min-h-0 flex-1">
        <div class="min-h-0 flex-1 overflow-auto">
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
              <tr v-for="pedido in pedidos" :key="pedido.id" class="border-b border-black/5 last:border-0 hover:bg-neutral-50">
                <td class="px-5 py-3.5">
                  <NuxtLink :to="`/admin/pedidos/${pedido.codigo}`" class="font-medium hover:text-ph-magenta">
                    {{ pedido.codigo }}
                  </NuxtLink>
                  <span class="block text-xs text-neutral-400">{{ formatDate(pedido.creadoEn) }}</span>
                </td>
                <td class="px-5 py-3.5 whitespace-nowrap">
                  {{ pedido.cliente.nombre }}
                </td>
                <td class="max-w-64 truncate px-5 py-3.5 text-neutral-600">
                  {{ pedido.items.map(item => `${item.cantidad} × ${item.nombreProducto}`).join(', ') }}
                </td>
                <td class="px-5 py-3.5">
                  <AdminStatusBadge :estado="pedido.estado" />
                </td>
                <td class="px-5 py-3.5">
                  <AdminDueDate :fecha="pedido.fechaEntrega" :cerrado="cerrado(pedido.estado)" />
                </td>
                <td class="px-5 py-3.5 text-neutral-600">
                  <span class="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <Icon :name="canalesPedido[pedido.canal].icon" />
                    {{ canalesPedido[pedido.canal].label }}
                  </span>
                </td>
                <td class="px-5 py-3.5 text-right font-medium tabular-nums">
                  {{ formatPrice(pedido.total) }}
                </td>
                <td class="px-5 py-3.5 text-right">
                  <span class="block tabular-nums">{{ formatPrice(pedido.saldo) }}</span>
                  <AdminPaymentBadge :total="pedido.total" :pagado="pedido.pagado" />
                </td>
              </tr>
              <tr v-if="!pedidos.length && !pending">
                <td colspan="8" class="px-5 py-12 text-center text-sm text-neutral-500">
                  No hay pedidos que coincidan con los filtros.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="totalPaginas > 1" class="flex shrink-0 items-center justify-between gap-3 border-t border-black/5 px-5 py-3">
          <p class="text-sm text-neutral-500">
            Página {{ pagina }} de {{ totalPaginas }}
          </p>
          <div class="flex gap-2">
            <button
              type="button"
              class="inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-medium ring-1 ring-black/10 disabled:opacity-40"
              :disabled="pagina <= 1"
              @click="router.replace({ query: { ...route.query, pagina: String(pagina - 1) } })"
            >
              <Icon name="lucide:chevron-left" /> Anterior
            </button>
            <button
              type="button"
              class="inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-medium ring-1 ring-black/10 disabled:opacity-40"
              :disabled="pagina >= totalPaginas"
              @click="router.replace({ query: { ...route.query, pagina: String(pagina + 1) } })"
            >
              Siguiente <Icon name="lucide:chevron-right" />
            </button>
          </div>
        </div>
      </AdminPanel>
    </template>
  </div>
</template>
