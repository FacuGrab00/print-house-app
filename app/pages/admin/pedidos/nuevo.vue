<script setup lang="ts">
import type { CanalPedido, EstadoPedido, MedioPago, TipoEntrega } from '~~/server/database/schema'
import type { PedidoDetalle } from '~/types/panel'
import { canalesPedido, estadosPedido, mediosPago } from '~/data/panel'

definePageMeta({ layout: 'admin', title: 'Nuevo pedido' })
useSeoMeta({ title: 'Nuevo pedido · Panel' })

const route = useRoute()

// Para elegir cliente y productos existentes
const { data: clientes } = await useFetch('/api/admin/clientes', {
  key: 'panel-clientes-select',
  query: { porPagina: 100 },
})
const { data: productos } = await useFetch('/api/admin/productos', {
  key: 'panel-productos-select',
  query: { activo: 'true' },
})
const { data: configuracion } = await useConfiguracionPanel()

const CLIENTE_NUEVO = 0

interface Linea {
  productoId: number | null
  nombreProducto: string
  detalle: string
  cantidad: number
  precioUnitario: number
}

function lineaVacia(): Linea {
  return { productoId: null, nombreProducto: '', detalle: '', cantidad: 1, precioUnitario: 0 }
}

const form = reactive({
  // Si viene ?cliente=3 se preselecciona ese cliente
  clienteId: Number(route.query.cliente) || CLIENTE_NUEVO,
  cliente: { nombre: '', telefono: '', instagram: '', email: '' },
  estado: 'nuevo' as EstadoPedido,
  canal: 'whatsapp' as CanalPedido,
  entrega: 'retiro' as TipoEntrega,
  fechaEntrega: '',
  notas: '',
  notasInternas: '',
  descuento: 0,
  items: [lineaVacia()] as Linea[],
  sena: 0,
  medioSena: 'transferencia' as MedioPago,
})

/** Al elegir un producto se completan nombre y precio de lista */
function alElegirProducto(linea: Linea, valor: string) {
  const id = Number(valor)
  const producto = productos.value?.find(item => item.id === id)
  linea.productoId = producto ? producto.id : null
  if (producto) {
    linea.nombreProducto = producto.nombre
    linea.precioUnitario = producto.precio
    if (linea.cantidad < producto.cantidadMinima) linea.cantidad = producto.cantidadMinima
  }
}

const subtotal = computed(() => form.items.reduce(
  (total, linea) => total + Math.max(0, linea.cantidad) * Math.max(0, linea.precioUnitario),
  0,
))
const descuento = computed(() => Math.min(Math.max(0, Math.round(form.descuento) || 0), subtotal.value))
const total = computed(() => subtotal.value - descuento.value)

// Seña sugerida: se completa sola mientras el usuario no la haya tocado
const senaTocada = ref(false)
const senaSugerida = computed(() => Math.round(total.value * (configuracion.value?.senaSugerida ?? 0) / 100))

watch(senaSugerida, (valor) => {
  if (!senaTocada.value) form.sena = valor
})

const envio = useAccion()

const lineasValidas = computed(() => form.items.filter(linea => linea.nombreProducto.trim() && linea.cantidad > 0))

const problema = computed(() => {
  if (!form.clienteId && !form.cliente.nombre.trim()) return 'Elegí un cliente o cargá el nombre de uno nuevo'
  if (!lineasValidas.value.length) return 'Agregá al menos un producto'
  if (form.sena > total.value) return 'La seña no puede ser mayor al total'
  return ''
})

async function crear() {
  if (problema.value) {
    envio.error.value = problema.value
    return
  }

  const cuerpo = {
    ...(form.clienteId
      ? { clienteId: form.clienteId }
      : {
          cliente: {
            nombre: form.cliente.nombre.trim(),
            telefono: form.cliente.telefono.trim() || null,
            instagram: form.cliente.instagram.trim() || null,
            email: form.cliente.email.trim() || null,
          },
        }),
    estado: form.estado,
    canal: form.canal,
    entrega: form.entrega,
    fechaEntrega: form.fechaEntrega || null,
    notas: form.notas.trim() || null,
    notasInternas: form.notasInternas.trim() || null,
    descuento: descuento.value,
    items: lineasValidas.value.map(linea => ({
      productoId: linea.productoId,
      nombreProducto: linea.nombreProducto.trim(),
      detalle: linea.detalle.trim() || null,
      cantidad: Math.round(linea.cantidad),
      precioUnitario: Math.round(linea.precioUnitario),
    })),
    ...(form.sena > 0 ? { sena: { monto: Math.round(form.sena), medio: form.medioSena } } : {}),
  }

  const creado = await envio.ejecutar(() => $fetch<PedidoDetalle>('/api/admin/pedidos', { method: 'POST', body: cuerpo }))

  if (creado) {
    await refrescarResumen()
    await navigateTo(`/admin/pedidos/${creado.codigo}`)
  }
}

const inputClass = 'h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm outline-none transition focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20'
</script>

<template>
  <form class="space-y-6" @submit.prevent="crear">
    <NuxtLink to="/admin/pedidos" class="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-ph-ink">
      <Icon name="lucide:arrow-left" /> Pedidos
    </NuxtLink>

    <div class="grid gap-6 xl:grid-cols-3">
      <div class="space-y-6 xl:col-span-2">
        <AdminPanel title="Cliente" description="Elegí un cliente existente o cargá uno nuevo.">
          <div class="grid gap-4 sm:grid-cols-2">
            <label class="sm:col-span-2">
              <span class="mb-1.5 block text-sm font-medium">Buscar cliente</span>
              <select v-model.number="form.clienteId" :class="inputClass">
                <option :value="CLIENTE_NUEVO">
                  Cliente nuevo
                </option>
                <option v-for="cliente in clientes?.datos" :key="cliente.id" :value="cliente.id">
                  {{ cliente.nombre }}{{ cliente.telefono ? ` · ${cliente.telefono}` : '' }}
                </option>
              </select>
            </label>

            <template v-if="!form.clienteId">
              <label>
                <span class="mb-1.5 block text-sm font-medium">Nombre</span>
                <input v-model="form.cliente.nombre" type="text" maxlength="160" :class="inputClass" placeholder="Nombre y apellido o empresa">
              </label>
              <label>
                <span class="mb-1.5 block text-sm font-medium">WhatsApp</span>
                <input v-model="form.cliente.telefono" type="tel" maxlength="40" :class="inputClass" placeholder="+54 9 ...">
              </label>
              <label>
                <span class="mb-1.5 block text-sm font-medium">Instagram <span class="font-normal text-neutral-400">(opcional)</span></span>
                <input v-model="form.cliente.instagram" type="text" maxlength="60" :class="inputClass" placeholder="@usuario">
              </label>
              <label>
                <span class="mb-1.5 block text-sm font-medium">Email <span class="font-normal text-neutral-400">(opcional)</span></span>
                <input v-model="form.cliente.email" type="email" maxlength="191" :class="inputClass" placeholder="nombre@correo.com">
              </label>
            </template>
          </div>
        </AdminPanel>

        <AdminPanel title="Productos">
          <div class="space-y-4">
            <div v-for="(linea, indice) in form.items" :key="indice" class="grid gap-3 rounded-xl bg-ph-paper p-4 sm:grid-cols-12">
              <label class="sm:col-span-5">
                <span class="mb-1.5 block text-xs font-medium text-neutral-500">Producto</span>
                <select
                  :value="linea.productoId ?? ''"
                  :class="inputClass"
                  @change="alElegirProducto(linea, ($event.target as HTMLSelectElement).value)"
                >
                  <option value="">
                    Suelto (escribir el nombre)
                  </option>
                  <option v-for="producto in productos" :key="producto.id" :value="producto.id">
                    {{ producto.nombre }}
                  </option>
                </select>
              </label>
              <label class="sm:col-span-2">
                <span class="mb-1.5 block text-xs font-medium text-neutral-500">Cantidad</span>
                <input v-model.number="linea.cantidad" type="number" min="1" :class="inputClass">
              </label>
              <label class="sm:col-span-3">
                <span class="mb-1.5 block text-xs font-medium text-neutral-500">Precio unit.</span>
                <input v-model.number="linea.precioUnitario" type="number" min="0" :class="inputClass">
              </label>
              <div class="flex items-end sm:col-span-2">
                <button
                  type="button"
                  class="inline-flex h-11 w-full items-center justify-center rounded-xl text-neutral-400 hover:bg-white hover:text-rose-600 disabled:opacity-40"
                  :disabled="form.items.length === 1"
                  aria-label="Quitar producto"
                  @click="form.items.splice(indice, 1)"
                >
                  <Icon name="lucide:trash-2" />
                </button>
              </div>
              <label v-if="!linea.productoId" class="sm:col-span-12">
                <span class="mb-1.5 block text-xs font-medium text-neutral-500">Nombre del producto</span>
                <input v-model="linea.nombreProducto" type="text" maxlength="160" :class="inputClass" placeholder="Producto que no está en el catálogo">
              </label>
              <label class="sm:col-span-12">
                <span class="mb-1.5 block text-xs font-medium text-neutral-500">Detalle / personalización</span>
                <input v-model="linea.detalle" type="text" maxlength="500" :class="inputClass" placeholder="Modelo, colores, texto, talles...">
              </label>
              <p class="text-right text-sm text-neutral-500 sm:col-span-12">
                Subtotal: <span class="font-medium tabular-nums text-ph-ink">{{ formatPrice(Math.max(0, linea.cantidad) * Math.max(0, linea.precioUnitario)) }}</span>
              </p>
            </div>
            <button
              type="button"
              class="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium ring-1 ring-black/10 hover:ring-black/30"
              @click="form.items.push(lineaVacia())"
            >
              <Icon name="lucide:plus" /> Agregar producto
            </button>
          </div>
        </AdminPanel>

        <AdminPanel title="Indicaciones">
          <label class="block">
            <span class="mb-1.5 block text-sm font-medium">Indicaciones del cliente</span>
            <textarea
              v-model="form.notas"
              rows="3"
              class="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20"
              placeholder="Lo que pidió el cliente..."
            />
          </label>
          <label class="mt-4 block">
            <span class="mb-1.5 block text-sm font-medium">Notas internas <span class="font-normal text-neutral-400">solo las ve el equipo</span></span>
            <textarea
              v-model="form.notasInternas"
              rows="2"
              class="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20"
            />
          </label>
        </AdminPanel>
      </div>

      <div class="space-y-6">
        <AdminPanel title="Detalles">
          <div class="space-y-4">
            <label class="block">
              <span class="mb-1.5 block text-sm font-medium">Estado</span>
              <select v-model="form.estado" :class="inputClass">
                <option v-for="estado in estadosPedido" :key="estado.id" :value="estado.id">
                  {{ estado.label }}
                </option>
              </select>
            </label>
            <label class="block">
              <span class="mb-1.5 block text-sm font-medium">Canal</span>
              <select v-model="form.canal" :class="inputClass">
                <option v-for="(canal, id) in canalesPedido" :key="id" :value="id">
                  {{ canal.label }}
                </option>
              </select>
            </label>
            <label class="block">
              <span class="mb-1.5 block text-sm font-medium">Fecha de entrega</span>
              <input v-model="form.fechaEntrega" type="date" :class="inputClass">
            </label>
            <fieldset>
              <legend class="mb-1.5 text-sm font-medium">
                Entrega
              </legend>
              <div class="grid grid-cols-2 gap-2">
                <label class="flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-200 px-3 py-2.5 text-sm has-checked:border-ph-ink has-checked:bg-ph-ink has-checked:text-white">
                  <input v-model="form.entrega" type="radio" value="retiro" name="entrega" class="sr-only"> <Icon name="lucide:store" /> Retiro
                </label>
                <label class="flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-200 px-3 py-2.5 text-sm has-checked:border-ph-ink has-checked:bg-ph-ink has-checked:text-white">
                  <input v-model="form.entrega" type="radio" value="envio" name="entrega" class="sr-only"> <Icon name="lucide:truck" /> Envío
                </label>
              </div>
            </fieldset>
          </div>
        </AdminPanel>

        <AdminPanel title="Pago">
          <div class="space-y-4">
            <dl class="space-y-2 text-sm">
              <div class="flex justify-between">
                <dt class="text-neutral-500">
                  Subtotal
                </dt>
                <dd class="tabular-nums">
                  {{ formatPrice(subtotal) }}
                </dd>
              </div>
              <div class="flex items-center justify-between gap-3">
                <dt class="text-neutral-500">
                  Descuento
                </dt>
                <dd>
                  <input
                    v-model.number="form.descuento"
                    type="number"
                    min="0"
                    :max="subtotal"
                    class="h-9 w-28 rounded-lg border border-neutral-200 px-2 text-right text-sm tabular-nums outline-none focus:border-ph-cyan"
                    aria-label="Descuento"
                  >
                </dd>
              </div>
              <div class="flex justify-between border-t border-black/5 pt-2 font-semibold">
                <dt>Total</dt>
                <dd class="tabular-nums">
                  {{ formatPrice(total) }}
                </dd>
              </div>
            </dl>
            <label class="block">
              <span class="mb-1.5 block text-sm font-medium">Seña recibida</span>
              <input
                v-model.number="form.sena"
                type="number"
                min="0"
                :max="total"
                :class="inputClass"
                @input="senaTocada = true"
              >
              <button
                v-if="senaTocada && senaSugerida && form.sena !== senaSugerida"
                type="button"
                class="mt-1.5 text-xs font-medium text-neutral-500 hover:text-ph-ink"
                @click="form.sena = senaSugerida; senaTocada = false"
              >
                Usar la sugerida: {{ formatPrice(senaSugerida) }} ({{ configuracion?.senaSugerida }}%)
              </button>
            </label>
            <label v-if="form.sena > 0" class="block">
              <span class="mb-1.5 block text-sm font-medium">Medio de pago</span>
              <select v-model="form.medioSena" :class="inputClass">
                <option v-for="(label, id) in mediosPago" :key="id" :value="id">
                  {{ label }}
                </option>
              </select>
            </label>
          </div>
        </AdminPanel>

        <p v-if="envio.error.value" class="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <Icon name="lucide:triangle-alert" /> {{ envio.error.value }}
        </p>

        <div class="flex gap-2">
          <NuxtLink to="/admin/pedidos" class="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-white text-sm font-medium ring-1 ring-black/10 hover:ring-black/30">
            Cancelar
          </NuxtLink>
          <button
            type="submit"
            class="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-ph-ink text-sm font-medium text-white hover:bg-ph-magenta disabled:opacity-60"
            :disabled="envio.cargando.value"
          >
            <Icon :name="envio.cargando.value ? 'lucide:loader-circle' : 'lucide:check'" :class="envio.cargando.value && 'animate-spin'" />
            Crear pedido
          </button>
        </div>
      </div>
    </div>
  </form>
</template>
