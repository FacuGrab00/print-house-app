<script setup lang="ts">
import type { ClienteGuardado, ClienteLista } from '~/types/panel'

definePageMeta({ layout: 'admin', title: 'Clientes' })
useSeoMeta({ title: 'Clientes · Panel' })

const route = useRoute()
const router = useRouter()
const { user } = useUserSession()

const consulta = computed(() => ({
  q: typeof route.query.q === 'string' && route.query.q ? route.query.q : undefined,
  etiqueta: typeof route.query.etiqueta === 'string' && route.query.etiqueta ? route.query.etiqueta : undefined,
  porPagina: 100,
}))

const { data, pending, error, refresh } = await useFetch('/api/admin/clientes', {
  key: 'panel-clientes',
  query: consulta,
})

const clientes = computed(() => data.value?.datos ?? [])

// Las etiquetas son libres: las opciones del filtro salen de los clientes cargados
const etiquetas = computed(() => [...new Set(clientes.value.flatMap(cliente => cliente.etiquetas))].sort())

const busqueda = ref(typeof route.query.q === 'string' ? route.query.q : '')
watch(() => route.query.q, (valor) => {
  busqueda.value = typeof valor === 'string' ? valor : ''
})

function filtrar(cambios: Record<string, string | undefined>) {
  return router.replace({ query: combinarQuery(route.query, cambios) })
}

// --- Alta y edición -----------------------------------------------------

const formulario = reactive({
  abierto: false,
  id: null as number | null,
  nombre: '',
  telefono: '',
  email: '',
  instagram: '',
  etiquetas: '',
  notas: '',
})

const guardado = useAccion()
const baja = useAccion()

function abrirFormulario(cliente?: ClienteLista) {
  formulario.id = cliente?.id ?? null
  formulario.nombre = cliente?.nombre ?? ''
  formulario.telefono = cliente?.telefono ?? ''
  formulario.email = cliente?.email ?? ''
  formulario.instagram = cliente?.instagram ?? ''
  formulario.etiquetas = cliente?.etiquetas.join(', ') ?? ''
  formulario.notas = ''
  guardado.error.value = ''
  formulario.abierto = true
}

async function guardar() {
  const cuerpo = {
    nombre: formulario.nombre.trim(),
    telefono: formulario.telefono.trim() || null,
    email: formulario.email.trim() || null,
    instagram: formulario.instagram.trim() || null,
    etiquetas: formulario.etiquetas.split(',').map(etiqueta => etiqueta.trim()).filter(Boolean),
    notas: formulario.notas.trim() || null,
  }

  // El tipo va explícito: con la ruta armada al vuelo, inferirlo desborda a TypeScript
  const resultado = await guardado.ejecutar(() => formulario.id
    ? $fetch<ClienteGuardado>(`/api/admin/clientes/${formulario.id}`, { method: 'PATCH', body: cuerpo })
    : $fetch<ClienteGuardado>('/api/admin/clientes', { method: 'POST', body: cuerpo }))

  if (resultado) {
    formulario.abierto = false
    await refresh()
  }
}

async function eliminar(cliente: ClienteLista) {
  if (!confirm(`¿Eliminar a ${cliente.nombre}? Esta acción no se puede deshacer.`)) return

  const ok = await baja.ejecutar(() => $fetch<null>(`/api/admin/clientes/${cliente.id}`, { method: 'DELETE' }))
  if (ok !== undefined) await refresh()
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center gap-3">
      <form class="relative w-full sm:w-72" role="search" @submit.prevent="filtrar({ q: busqueda.trim() || undefined })">
        <Icon name="lucide:search" class="absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-400" />
        <input
          v-model="busqueda"
          type="search"
          placeholder="Buscar por nombre, teléfono o Instagram"
          aria-label="Buscar clientes"
          class="h-11 w-full rounded-xl border-0 bg-white pr-4 pl-10 text-sm ring-1 ring-black/5 outline-none focus:ring-2 focus:ring-ph-cyan/40"
          @search="filtrar({ q: busqueda.trim() || undefined })"
        >
      </form>

      <select
        class="h-11 rounded-xl border-0 bg-white px-3 text-sm ring-1 ring-black/5 outline-none"
        aria-label="Filtrar por etiqueta"
        :value="route.query.etiqueta ?? ''"
        @change="filtrar({ etiqueta: ($event.target as HTMLSelectElement).value || undefined })"
      >
        <option value="">
          Todas las etiquetas
        </option>
        <option v-for="etiqueta in etiquetas" :key="etiqueta" :value="etiqueta">
          {{ etiqueta }}
        </option>
      </select>

      <p v-if="pending" class="inline-flex items-center gap-1.5 text-sm text-neutral-500">
        <Icon name="lucide:loader-circle" class="animate-spin" /> Cargando
      </p>

      <button
        type="button"
        class="ml-auto inline-flex h-11 items-center gap-2 rounded-xl bg-ph-ink px-4 text-sm font-medium text-white hover:bg-ph-magenta"
        @click="abrirFormulario()"
      >
        <Icon name="lucide:user-plus" /> Nuevo cliente
      </button>
    </div>

    <p v-if="baja.error.value" class="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
      <Icon name="lucide:triangle-alert" /> {{ baja.error.value }}
    </p>

    <AdminErrorState v-if="error" :error="error" />

    <AdminPanel v-else flush>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="text-left text-xs text-neutral-500">
            <tr class="border-b border-black/5">
              <th class="px-5 py-3 font-medium">
                Cliente
              </th>
              <th class="px-5 py-3 font-medium">
                Contacto
              </th>
              <th class="px-5 py-3 text-right font-medium">
                Pedidos
              </th>
              <th class="px-5 py-3 text-right font-medium">
                Total comprado
              </th>
              <th class="px-5 py-3 font-medium">
                Último pedido
              </th>
              <th class="px-5 py-3 font-medium">
                Etiquetas
              </th>
              <th class="px-5 py-3">
                <span class="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="cliente in clientes" :key="cliente.id" class="border-b border-black/5 last:border-0 hover:bg-neutral-50">
              <td class="px-5 py-3.5">
                <div class="flex items-center gap-3">
                  <AdminAvatar :name="cliente.nombre" />
                  <div>
                    <p class="font-medium whitespace-nowrap">
                      {{ cliente.nombre }}
                    </p>
                    <p v-if="cliente.instagram" class="text-xs text-neutral-500">
                      @{{ cliente.instagram }}
                    </p>
                  </div>
                </div>
              </td>
              <td class="px-5 py-3.5 whitespace-nowrap text-neutral-600">
                {{ cliente.telefono ?? '—' }}
                <p v-if="cliente.email" class="text-xs text-neutral-500">
                  {{ cliente.email }}
                </p>
              </td>
              <td class="px-5 py-3.5 text-right tabular-nums">
                <NuxtLink
                  v-if="cliente.cantidadPedidos"
                  :to="{ path: '/admin/pedidos', query: { vista: 'lista', q: cliente.nombre } }"
                  class="hover:text-ph-magenta"
                >
                  {{ cliente.cantidadPedidos }}
                </NuxtLink>
                <span v-else class="text-neutral-400">0</span>
              </td>
              <td class="px-5 py-3.5 text-right font-medium tabular-nums">
                {{ formatPrice(cliente.totalComprado) }}
              </td>
              <td class="px-5 py-3.5 whitespace-nowrap text-neutral-600">
                {{ cliente.ultimoPedido ? formatDate(cliente.ultimoPedido) : '—' }}
              </td>
              <td class="px-5 py-3.5">
                <div class="flex flex-wrap gap-1">
                  <span
                    v-for="etiqueta in cliente.etiquetas"
                    :key="etiqueta"
                    class="rounded-full bg-neutral-100 px-2 py-0.5 text-xs whitespace-nowrap text-neutral-600"
                  >
                    {{ etiqueta }}
                  </span>
                </div>
              </td>
              <td class="px-5 py-3.5 text-right">
                <div class="flex justify-end gap-1">
                  <a
                    v-if="cliente.telefono"
                    :href="`https://wa.me/${cliente.telefono.replace(/\D/g, '')}`"
                    target="_blank"
                    rel="noopener"
                    class="inline-flex size-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-[#25d366]"
                    :aria-label="`Escribir a ${cliente.nombre}`"
                  >
                    <Icon name="simple-icons:whatsapp" />
                  </a>
                  <button
                    type="button"
                    class="inline-flex size-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100"
                    :aria-label="`Editar ${cliente.nombre}`"
                    @click="abrirFormulario(cliente)"
                  >
                    <Icon name="lucide:pencil" />
                  </button>
                  <button
                    v-if="user?.rol === 'admin'"
                    type="button"
                    class="inline-flex size-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-rose-600 disabled:opacity-40"
                    :disabled="baja.cargando.value"
                    :aria-label="`Eliminar ${cliente.nombre}`"
                    @click="eliminar(cliente)"
                  >
                    <Icon name="lucide:trash-2" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!clientes.length && !pending">
              <td colspan="7" class="px-5 py-12 text-center text-sm text-neutral-500">
                {{ route.query.q || route.query.etiqueta ? 'No hay clientes que coincidan con la búsqueda.' : 'Todavía no hay clientes cargados.' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </AdminPanel>

    <AdminDialog
      v-if="formulario.abierto"
      :titulo="formulario.id ? 'Editar cliente' : 'Nuevo cliente'"
      @cerrar="formulario.abierto = false"
    >
      <form class="space-y-4" @submit.prevent="guardar">
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium">Nombre</span>
          <input
            v-model="formulario.nombre"
            type="text"
            required
            maxlength="160"
            placeholder="Nombre y apellido o empresa"
            class="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20"
          >
        </label>
        <div class="grid gap-4 sm:grid-cols-2">
          <label class="block">
            <span class="mb-1.5 block text-sm font-medium">WhatsApp</span>
            <input
              v-model="formulario.telefono"
              type="tel"
              maxlength="40"
              placeholder="+54 9 ..."
              class="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20"
            >
          </label>
          <label class="block">
            <span class="mb-1.5 block text-sm font-medium">Instagram</span>
            <input
              v-model="formulario.instagram"
              type="text"
              maxlength="60"
              placeholder="@usuario"
              class="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20"
            >
          </label>
        </div>
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium">Email</span>
          <input
            v-model="formulario.email"
            type="email"
            maxlength="191"
            placeholder="nombre@correo.com"
            class="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20"
          >
        </label>
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium">
            Etiquetas <span class="font-normal text-neutral-400">separadas por coma</span>
          </span>
          <input
            v-model="formulario.etiquetas"
            type="text"
            placeholder="Frecuente, Empresa"
            class="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20"
          >
        </label>
        <label v-if="!formulario.id" class="block">
          <span class="mb-1.5 block text-sm font-medium">Notas <span class="font-normal text-neutral-400">(opcional)</span></span>
          <textarea
            v-model="formulario.notas"
            rows="2"
            class="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20"
          />
        </label>

        <p v-if="guardado.error.value" class="text-sm text-rose-700">
          {{ guardado.error.value }}
        </p>

        <div class="flex gap-2 pt-1">
          <button
            type="button"
            class="inline-flex h-11 flex-1 items-center justify-center rounded-xl text-sm font-medium ring-1 ring-black/10 hover:ring-black/30"
            @click="formulario.abierto = false"
          >
            Cancelar
          </button>
          <button
            type="submit"
            class="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-ph-ink text-sm font-medium text-white hover:bg-ph-magenta disabled:opacity-60"
            :disabled="guardado.cargando.value"
          >
            <Icon :name="guardado.cargando.value ? 'lucide:loader-circle' : 'lucide:check'" :class="guardado.cargando.value && 'animate-spin'" />
            Guardar
          </button>
        </div>
      </form>
    </AdminDialog>
  </div>
</template>
