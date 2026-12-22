<script setup lang="ts">
import type { EstadoPedido, MedioPago, TipoEntrega, TipoEvento } from '~~/server/database/schema'
import type { PedidoDetalle } from '~/types/panel'
import { canalesPedido, estadosPedido, mediosPago, tiposEntrega } from '~/data/panel'

definePageMeta({ layout: 'admin', title: 'Detalle del pedido' })

const route = useRoute()
const { user } = useUserSession()
const { data: configuracion } = await useConfiguracionPanel()
const codigo = computed(() => String(route.params.id))

const { data: pedido, error } = await useFetch<PedidoDetalle>(() => `/api/admin/pedidos/${codigo.value}`, {
  key: () => `panel-pedido-${codigo.value}`,
})

if (error.value) {
  throw createError({
    statusCode: error.value.statusCode ?? 500,
    statusMessage: mensajeError(error.value, 'No se pudo cargar el pedido'),
    fatal: true,
  })
}

useSeoMeta({ title: () => `${pedido.value?.codigo ?? 'Pedido'} · Panel` })

const iconosEvento: Record<TipoEvento, string> = {
  creado: 'lucide:plus',
  estado: 'lucide:pen-tool',
  pago: 'lucide:wallet',
  pago_eliminado: 'lucide:rotate-ccw',
  editado: 'lucide:pencil',
}

const cerrado = computed(() => pedido.value?.estado === 'entregado' || pedido.value?.estado === 'cancelado')
const porcentajePagado = computed(() => {
  const datos = pedido.value
  if (!datos?.total) return 0
  return Math.round((datos.pagado / datos.total) * 100)
})
const whatsapp = computed(() => pedido.value?.cliente.telefono?.replace(/\D/g, '') ?? '')

// --- Edición del pedido -------------------------------------------------

const edicion = useAccion()

/** Aplica un cambio parcial y se queda con el pedido que devuelve el servidor */
async function editar(cambios: Record<string, unknown>) {
  const actualizado = await edicion.ejecutar(() => $fetch<PedidoDetalle>(`/api/admin/pedidos/${codigo.value}`, {
    method: 'PATCH',
    body: cambios,
  }))
  if (actualizado) {
    pedido.value = actualizado
    await refrescarResumen()
  }
  return actualizado
}

// Notas internas: se guardan con el botón, no en cada tecla
const notasInternas = ref('')
watchEffect(() => {
  notasInternas.value = pedido.value?.notasInternas ?? ''
})
const notasCambiadas = computed(() => notasInternas.value !== (pedido.value?.notasInternas ?? ''))

// --- Pagos --------------------------------------------------------------

const dialogoPago = ref(false)
const pago = useAccion()
const nuevoPago = reactive({ monto: '', medio: 'transferencia' as MedioPago, nota: '' })

function abrirDialogoPago() {
  const saldo = pedido.value?.saldo ?? 0
  nuevoPago.monto = saldo > 0 ? String(saldo) : ''
  nuevoPago.medio = 'transferencia'
  nuevoPago.nota = ''
  pago.error.value = ''
  dialogoPago.value = true
}

async function registrarPago() {
  const monto = Math.round(Number(nuevoPago.monto))
  if (!Number.isFinite(monto) || monto < 1) {
    pago.error.value = 'Ingresá un monto mayor a cero'
    return
  }

  const actualizado = await pago.ejecutar(() => $fetch<PedidoDetalle>(`/api/admin/pedidos/${codigo.value}/pagos`, {
    method: 'POST',
    body: { monto, medio: nuevoPago.medio, nota: nuevoPago.nota.trim() || null },
  }))

  if (actualizado) {
    pedido.value = actualizado
    dialogoPago.value = false
    await refrescarResumen()
  }
}

async function eliminarPago(pagoId: number, monto: number) {
  if (!confirm(`¿Eliminar el pago de ${formatPrice(monto)}? Se va a recalcular el saldo del pedido.`)) return

  const actualizado = await pago.ejecutar(() => $fetch<PedidoDetalle>(`/api/admin/pedidos/${codigo.value}/pagos/${pagoId}`, {
    method: 'DELETE',
  }))

  if (actualizado) {
    pedido.value = actualizado
    await refrescarResumen()
  }
}
</script>

<template>
  <div v-if="pedido" class="space-y-6">
    <div class="flex flex-wrap items-start gap-4">
      <div>
        <NuxtLink to="/admin/pedidos" class="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-ph-ink">
          <Icon name="lucide:arrow-left" /> Pedidos
        </NuxtLink>
        <div class="mt-2 flex flex-wrap items-center gap-3">
          <h2 class="text-2xl font-semibold">
            Pedido {{ pedido.codigo }}
          </h2>
          <AdminStatusBadge :estado="pedido.estado" />
        </div>
        <p class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-neutral-500">
          <span>Creado el {{ formatDate(pedido.creadoEn) }}</span>
          <span class="inline-flex items-center gap-1">
            <Icon :name="canalesPedido[pedido.canal].icon" /> {{ canalesPedido[pedido.canal].label }}
          </span>
        </p>
      </div>

      <div class="ml-auto flex flex-wrap items-center gap-2">
        <select
          class="h-10 rounded-xl border-0 bg-white px-3 text-sm ring-1 ring-black/5 outline-none disabled:opacity-60"
          aria-label="Cambiar estado"
          :value="pedido.estado"
          :disabled="edicion.cargando.value"
          @change="editar({ estado: ($event.target as HTMLSelectElement).value as EstadoPedido })"
        >
          <option v-for="estado in estadosPedido" :key="estado.id" :value="estado.id">
            {{ estado.label }}
          </option>
        </select>
        <a
          v-if="whatsapp"
          :href="`https://wa.me/${whatsapp}`"
          target="_blank"
          rel="noopener"
          class="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-medium ring-1 ring-black/5 hover:ring-black/20"
        >
          <Icon name="simple-icons:whatsapp" class="text-[#25d366]" /> Escribir
        </a>
      </div>
    </div>

    <p v-if="edicion.error.value" class="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
      <Icon name="lucide:triangle-alert" /> {{ edicion.error.value }}
    </p>

    <div class="grid gap-6 xl:grid-cols-3">
      <div class="space-y-6 xl:col-span-2">
        <AdminPanel title="Productos" flush>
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
                <tr v-for="item in pedido.items" :key="item.id" class="border-b border-black/5">
                  <td class="px-5 py-3.5">
                    <p class="font-medium">
                      {{ item.nombreProducto }}
                    </p>
                    <p v-if="item.detalle" class="text-xs text-neutral-500">
                      {{ item.detalle }}
                    </p>
                  </td>
                  <td class="px-5 py-3.5 text-right tabular-nums">
                    {{ item.cantidad }}
                  </td>
                  <td class="px-5 py-3.5 text-right tabular-nums">
                    {{ formatPrice(item.precioUnitario) }}
                  </td>
                  <td class="px-5 py-3.5 text-right font-medium tabular-nums">
                    {{ formatPrice(item.subtotal) }}
                  </td>
                </tr>
              </tbody>
              <tfoot class="text-neutral-600">
                <tr v-if="pedido.descuento">
                  <td colspan="3" class="px-5 pt-3.5 text-right">
                    Subtotal
                  </td>
                  <td class="px-5 pt-3.5 text-right tabular-nums">
                    {{ formatPrice(pedido.subtotal) }}
                  </td>
                </tr>
                <tr v-if="pedido.descuento" class="text-ph-magenta">
                  <td colspan="3" class="px-5 py-1 text-right">
                    Descuento
                  </td>
                  <td class="px-5 py-1 text-right tabular-nums">
                    −{{ formatPrice(pedido.descuento) }}
                  </td>
                </tr>
                <tr class="font-semibold text-ph-ink">
                  <td colspan="3" class="px-5 py-3.5 text-right">
                    Total
                  </td>
                  <td class="px-5 py-3.5 text-right tabular-nums">
                    {{ formatPrice(pedido.total) }}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </AdminPanel>

        <AdminPanel title="Indicaciones del cliente">
          <p class="rounded-xl bg-ph-paper p-4 text-sm whitespace-pre-line text-neutral-700">
            {{ pedido.notas || 'El cliente no dejó indicaciones.' }}
          </p>
        </AdminPanel>

        <AdminPanel title="Historial">
          <ol v-if="pedido.eventos.length" class="relative space-y-5 border-l border-neutral-200 pl-6">
            <li v-for="evento in pedido.eventos" :key="evento.id" class="relative">
              <span class="absolute top-0 -left-[37px] flex size-6 items-center justify-center rounded-full bg-white text-xs text-neutral-600 ring-1 ring-neutral-200">
                <Icon :name="iconosEvento[evento.tipo]" />
              </span>
              <p class="text-sm font-medium">
                {{ evento.mensaje }}
              </p>
              <p class="mt-0.5 text-xs text-neutral-400">
                {{ formatDateTime(evento.creadoEn) }} hs
                <template v-if="evento.usuario"> · {{ evento.usuario.nombre }}</template>
              </p>
            </li>
          </ol>
          <p v-else class="text-sm text-neutral-500">
            Todavía no hay movimientos.
          </p>
        </AdminPanel>
      </div>

      <div class="space-y-6">
        <AdminPanel title="Cliente">
          <div class="flex items-center gap-3">
            <AdminAvatar :name="pedido.cliente.nombre" class="size-11" />
            <div class="min-w-0">
              <p class="truncate font-medium">
                {{ pedido.cliente.nombre }}
              </p>
              <NuxtLink
                :to="{ path: '/admin/pedidos', query: { vista: 'lista', q: pedido.cliente.nombre } }"
                class="text-xs text-neutral-500 hover:text-ph-magenta"
              >
                Ver sus pedidos
              </NuxtLink>
            </div>
          </div>
          <ul class="mt-4 space-y-2.5 text-sm text-neutral-600">
            <li v-if="pedido.cliente.telefono" class="flex items-center gap-2">
              <Icon name="lucide:phone" class="text-neutral-400" /> {{ pedido.cliente.telefono }}
            </li>
            <li v-if="pedido.cliente.instagram" class="flex items-center gap-2">
              <Icon name="simple-icons:instagram" class="text-neutral-400" /> @{{ pedido.cliente.instagram }}
            </li>
            <li v-if="pedido.cliente.email" class="flex items-center gap-2">
              <Icon name="lucide:mail" class="text-neutral-400" /> {{ pedido.cliente.email }}
            </li>
          </ul>
          <div v-if="pedido.cliente.etiquetas.length" class="mt-4 flex flex-wrap gap-1">
            <span
              v-for="etiqueta in pedido.cliente.etiquetas"
              :key="etiqueta"
              class="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600"
            >
              {{ etiqueta }}
            </span>
          </div>
        </AdminPanel>

        <AdminPanel title="Pagos">
          <template #actions>
            <AdminPaymentBadge :total="pedido.total" :pagado="pedido.pagado" />
          </template>
          <dl class="space-y-2 text-sm">
            <div class="flex justify-between">
              <dt class="text-neutral-500">
                Total
              </dt>
              <dd class="tabular-nums">
                {{ formatPrice(pedido.total) }}
              </dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-neutral-500">
                Pagado
              </dt>
              <dd class="tabular-nums">
                {{ formatPrice(pedido.pagado) }}
              </dd>
            </div>
            <div class="flex justify-between border-t border-black/5 pt-2 font-semibold">
              <dt>Saldo</dt>
              <dd class="tabular-nums">
                {{ formatPrice(pedido.saldo) }}
              </dd>
            </div>
          </dl>
          <div
            class="mt-4 h-2 overflow-hidden rounded-full bg-neutral-100"
            role="progressbar"
            :aria-valuenow="porcentajePagado"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-label="Porcentaje pagado"
          >
            <div class="h-full rounded-full bg-emerald-500 transition-[width]" :style="{ width: `${porcentajePagado}%` }" />
          </div>
          <p class="mt-1.5 text-xs text-neutral-500">
            {{ porcentajePagado }}% pagado
          </p>

          <ul v-if="pedido.pagos.length" class="mt-4 space-y-2 border-t border-black/5 pt-4 text-sm">
            <li v-for="item in pedido.pagos" :key="item.id" class="flex items-start justify-between gap-2">
              <span class="min-w-0 text-neutral-600">
                <span class="flex items-center gap-2">
                  <Icon name="lucide:arrow-down-left" class="shrink-0 text-emerald-600" />
                  {{ item.nota || mediosPago[item.medio] }}
                </span>
                <span class="block pl-6 text-xs text-neutral-400">
                  {{ formatDateTime(item.pagadoEn) }} · {{ mediosPago[item.medio] }}
                </span>
              </span>
              <span class="flex shrink-0 items-center gap-1">
                <span class="tabular-nums">{{ formatPrice(item.monto) }}</span>
                <button
                  v-if="user?.rol === 'admin'"
                  type="button"
                  class="inline-flex size-7 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-rose-600 disabled:opacity-40"
                  :disabled="pago.cargando.value"
                  :aria-label="`Eliminar pago de ${formatPrice(item.monto)}`"
                  @click="eliminarPago(item.id, item.monto)"
                >
                  <Icon name="lucide:trash-2" class="text-sm" />
                </button>
              </span>
            </li>
          </ul>

          <p v-if="pago.error.value && !dialogoPago" class="mt-3 text-sm text-rose-700">
            {{ pago.error.value }}
          </p>

          <button
            v-if="pedido.saldo > 0 && pedido.estado !== 'cancelado'"
            type="button"
            class="mt-5 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-ph-ink text-sm font-medium text-white hover:bg-ph-magenta"
            @click="abrirDialogoPago"
          >
            <Icon name="lucide:plus" /> Registrar pago
          </button>
        </AdminPanel>

        <AdminPanel title="Entrega">
          <div class="space-y-4">
            <label class="block">
              <span class="mb-1.5 block text-sm text-neutral-500">Fecha</span>
              <input
                type="date"
                class="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none transition focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20"
                :value="pedido.fechaEntrega ?? ''"
                :disabled="edicion.cargando.value"
                @change="editar({ fechaEntrega: ($event.target as HTMLInputElement).value || null })"
              >
            </label>
            <div>
              <span class="mb-1.5 block text-sm text-neutral-500">Modalidad</span>
              <div class="grid grid-cols-2 gap-2">
                <button
                  v-for="(modo, id) in tiposEntrega"
                  :key="id"
                  type="button"
                  class="flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition"
                  :class="pedido.entrega === id ? 'border-ph-ink bg-ph-ink text-white' : 'border-neutral-200 hover:border-neutral-400'"
                  :disabled="edicion.cargando.value"
                  @click="editar({ entrega: id as TipoEntrega })"
                >
                  <Icon :name="modo.icon" /> {{ id === 'envio' ? 'Envío' : 'Retiro' }}
                </button>
              </div>
            </div>
            <p v-if="pedido.fechaEntrega" class="text-sm">
              <AdminDueDate :fecha="pedido.fechaEntrega" :cerrado="cerrado" />
            </p>
          </div>
        </AdminPanel>

        <AdminPanel title="Notas internas" description="Solo las ve el equipo.">
          <textarea
            v-model="notasInternas"
            rows="4"
            placeholder="Detalles de producción, acuerdos con el cliente..."
            class="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20"
          />
          <button
            v-if="notasCambiadas"
            type="button"
            class="mt-3 inline-flex h-10 items-center gap-2 rounded-xl bg-ph-ink px-4 text-sm font-medium text-white hover:bg-ph-magenta disabled:opacity-60"
            :disabled="edicion.cargando.value"
            @click="editar({ notasInternas: notasInternas.trim() || null })"
          >
            <Icon name="lucide:check" /> Guardar notas
          </button>
        </AdminPanel>
      </div>
    </div>

    <AdminDialog
      v-if="dialogoPago"
      titulo="Registrar pago"
      :descripcion="`Saldo pendiente: ${formatPrice(pedido.saldo)}`"
      @cerrar="dialogoPago = false"
    >
      <form class="space-y-4" @submit.prevent="registrarPago">
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium">Monto</span>
          <input
            v-model="nuevoPago.monto"
            type="number"
            min="1"
            :max="pedido.saldo"
            required
            class="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20"
          >
        </label>
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium">Medio de pago</span>
          <select
            v-model="nuevoPago.medio"
            class="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20"
          >
            <option v-for="(label, id) in mediosPago" :key="id" :value="id">
              {{ label }}
            </option>
          </select>
        </label>

        <p
          v-if="nuevoPago.medio === 'transferencia' && configuracion?.aliasPago"
          class="flex items-center gap-2 rounded-xl bg-ph-paper px-3 py-2.5 text-sm text-neutral-600"
        >
          <Icon name="lucide:landmark" class="shrink-0 text-neutral-400" />
          Alias para transferencias: <strong class="text-ph-ink">{{ configuracion.aliasPago }}</strong>
        </p>
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium">Nota <span class="font-normal text-neutral-400">(opcional)</span></span>
          <input
            v-model="nuevoPago.nota"
            type="text"
            maxlength="255"
            placeholder="Seña, saldo final..."
            class="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20"
          >
        </label>

        <p v-if="pago.error.value" class="text-sm text-rose-700">
          {{ pago.error.value }}
        </p>

        <div class="flex gap-2 pt-1">
          <button
            type="button"
            class="inline-flex h-11 flex-1 items-center justify-center rounded-xl text-sm font-medium ring-1 ring-black/10 hover:ring-black/30"
            @click="dialogoPago = false"
          >
            Cancelar
          </button>
          <button
            type="submit"
            class="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-ph-ink text-sm font-medium text-white hover:bg-ph-magenta disabled:opacity-60"
            :disabled="pago.cargando.value"
          >
            <Icon :name="pago.cargando.value ? 'lucide:loader-circle' : 'lucide:check'" :class="pago.cargando.value && 'animate-spin'" />
            Registrar
          </button>
        </div>
      </form>
    </AdminDialog>
  </div>
</template>
