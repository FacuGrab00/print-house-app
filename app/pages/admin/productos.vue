<script setup lang="ts">
import type { OpcionProducto } from '~~/server/database/schema'
import type { ProductoAdmin, ProductoGuardado } from '~/types/panel'

definePageMeta({ layout: 'admin', title: 'Productos' })
useSeoMeta({ title: 'Productos · Panel' })

const route = useRoute()
const router = useRouter()
const { user } = useUserSession()

const { data: categorias } = await useFetch('/api/admin/categorias', { key: 'panel-categorias' })

const consulta = computed(() => ({
  q: typeof route.query.q === 'string' && route.query.q ? route.query.q : undefined,
  categoriaId: typeof route.query.categoria === 'string' && route.query.categoria ? route.query.categoria : undefined,
}))

const { data, pending, error, refresh } = await useFetch('/api/admin/productos', {
  key: 'panel-productos',
  query: consulta,
})

const productos = computed(() => data.value ?? [])

const busqueda = ref(typeof route.query.q === 'string' ? route.query.q : '')
watch(() => route.query.q, (valor) => {
  busqueda.value = typeof valor === 'string' ? valor : ''
})

function filtrar(cambios: Record<string, string | undefined>) {
  return router.replace({ query: combinarQuery(route.query, cambios) })
}

// --- Visibilidad en el sitio -------------------------------------------

const visibilidad = useAccion()

async function alternarActivo(producto: ProductoAdmin) {
  const ok = await visibilidad.ejecutar(() => $fetch<ProductoGuardado>(`/api/admin/productos/${producto.id}`, {
    method: 'PATCH',
    body: { activo: !producto.activo },
  }))
  if (ok) await refresh()
}

// --- Alta y edición -----------------------------------------------------

function productoVacio() {
  return {
    id: null as number | null,
    slug: '',
    nombre: '',
    categoriaId: 0,
    descripcion: '',
    icono: 'lucide:package',
    imagenUrl: '',
    precio: '0',
    cantidadMinima: '1',
    opciones: [] as OpcionProducto[],
    permiteTexto: true,
    permiteArchivo: true,
    destacado: false,
    activo: true,
  }
}

const formulario = reactive({ abierto: false, ...productoVacio() })
const guardado = useAccion()
const baja = useAccion()

function abrirFormulario(producto?: ProductoAdmin) {
  Object.assign(formulario, productoVacio())
  // Un producto nuevo arranca en la primera categoría
  formulario.categoriaId = categorias.value?.[0]?.id ?? 0
  if (producto) {
    Object.assign(formulario, {
      id: producto.id,
      slug: producto.slug,
      nombre: producto.nombre,
      categoriaId: producto.categoriaId,
      descripcion: producto.descripcion,
      icono: producto.icono,
      imagenUrl: producto.imagenUrl ?? '',
      precio: String(producto.precio),
      cantidadMinima: String(producto.cantidadMinima),
      // Copia profunda para poder cancelar sin tocar la tabla
      opciones: JSON.parse(JSON.stringify(producto.opciones)) as OpcionProducto[],
      permiteTexto: producto.permiteTexto,
      permiteArchivo: producto.permiteArchivo,
      destacado: producto.destacado,
      activo: producto.activo,
    })
  }
  guardado.error.value = ''
  formulario.abierto = true
}

/** El slug se arma solo mientras el producto es nuevo */
function alEscribirNombre() {
  if (formulario.id) return
  formulario.slug = normalizeText(formulario.nombre)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function agregarOpcion() {
  formulario.opciones.push({
    id: `opcion-${formulario.opciones.length + 1}`,
    etiqueta: '',
    valores: [{ etiqueta: '' }],
  })
}

function agregarValor(opcion: OpcionProducto) {
  opcion.valores.push({ etiqueta: '' })
}

async function guardar() {
  const opciones = formulario.opciones
    .map(opcion => ({
      id: opcion.id.trim() || normalizeText(opcion.etiqueta).replace(/[^a-z0-9]+/g, '-'),
      etiqueta: opcion.etiqueta.trim(),
      valores: opcion.valores
        .filter(valor => valor.etiqueta.trim())
        .map(valor => ({
          etiqueta: valor.etiqueta.trim(),
          ...(valor.extra ? { extra: Math.round(Number(valor.extra)) } : {}),
        })),
    }))
    .filter(opcion => opcion.etiqueta && opcion.valores.length)

  const cuerpo = {
    slug: formulario.slug.trim(),
    nombre: formulario.nombre.trim(),
    categoriaId: formulario.categoriaId,
    descripcion: formulario.descripcion.trim(),
    icono: formulario.icono.trim() || 'lucide:package',
    imagenUrl: formulario.imagenUrl.trim() || null,
    precio: Math.round(Number(formulario.precio)) || 0,
    cantidadMinima: Math.max(1, Math.round(Number(formulario.cantidadMinima)) || 1),
    opciones,
    permiteTexto: formulario.permiteTexto,
    permiteArchivo: formulario.permiteArchivo,
    destacado: formulario.destacado,
    activo: formulario.activo,
  }

  // El tipo va explícito: con la ruta armada al vuelo, inferirlo desborda a TypeScript
  const resultado = await guardado.ejecutar(() => formulario.id
    ? $fetch<ProductoGuardado>(`/api/admin/productos/${formulario.id}`, { method: 'PATCH', body: cuerpo })
    : $fetch<ProductoGuardado>('/api/admin/productos', { method: 'POST', body: cuerpo }))

  if (resultado) {
    formulario.abierto = false
    await refresh()
  }
}

async function eliminar(producto: ProductoAdmin) {
  if (!confirm(`¿Eliminar "${producto.nombre}"? Los pedidos que lo incluyan conservan el nombre y el precio.`)) return

  const ok = await baja.ejecutar(() => $fetch<null>(`/api/admin/productos/${producto.id}`, { method: 'DELETE' }))
  if (ok !== undefined) await refresh()
}

const campoClass = 'h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none transition focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20'
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center gap-3">
      <form class="relative w-full sm:w-72" role="search" @submit.prevent="filtrar({ q: busqueda.trim() || undefined })">
        <Icon name="lucide:search" class="absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-400" />
        <input
          v-model="busqueda"
          type="search"
          placeholder="Buscar productos"
          aria-label="Buscar productos"
          class="h-11 w-full rounded-xl border-0 bg-white pr-4 pl-10 text-sm ring-1 ring-black/5 outline-none focus:ring-2 focus:ring-ph-cyan/40"
          @search="filtrar({ q: busqueda.trim() || undefined })"
        >
      </form>

      <select
        class="h-11 rounded-xl border-0 bg-white px-3 text-sm ring-1 ring-black/5 outline-none"
        aria-label="Filtrar por categoría"
        :value="route.query.categoria ?? ''"
        @change="filtrar({ categoria: ($event.target as HTMLSelectElement).value || undefined })"
      >
        <option value="">
          Todas las categorías
        </option>
        <option v-for="categoria in categorias" :key="categoria.id" :value="String(categoria.id)">
          {{ categoria.nombre }}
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
        <Icon name="lucide:plus" /> Nuevo producto
      </button>
    </div>

    <p v-if="baja.error.value || visibilidad.error.value" class="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
      <Icon name="lucide:triangle-alert" /> {{ baja.error.value || visibilidad.error.value }}
    </p>

    <AdminErrorState v-if="error" :error="error" />

    <AdminPanel v-else flush>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="text-left text-xs text-neutral-500">
            <tr class="border-b border-black/5">
              <th class="px-5 py-3 font-medium">
                Producto
              </th>
              <th class="px-5 py-3 font-medium">
                Categoría
              </th>
              <th class="px-5 py-3 text-right font-medium">
                Precio base
              </th>
              <th class="px-5 py-3 text-right font-medium">
                Mínimo
              </th>
              <th class="px-5 py-3 font-medium">
                Variantes
              </th>
              <th class="px-5 py-3 font-medium">
                Visible
              </th>
              <th class="px-5 py-3">
                <span class="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="producto in productos" :key="producto.id" class="border-b border-black/5 last:border-0 hover:bg-neutral-50">
              <td class="px-5 py-3">
                <div class="flex items-center gap-3">
                  <NuxtImg v-if="producto.imagenUrl" :src="producto.imagenUrl" :alt="producto.nombre" class="size-11 shrink-0 rounded-lg object-cover" />
                  <span
                    v-else
                    class="flex size-11 shrink-0 items-center justify-center rounded-lg text-xl text-ph-ink"
                    :class="brandColors[producto.categoria.color].soft"
                  >
                    <Icon :name="producto.icono" />
                  </span>
                  <div>
                    <p class="font-medium whitespace-nowrap">
                      {{ producto.nombre }}
                    </p>
                    <p v-if="producto.destacado" class="text-xs text-ph-magenta">
                      Destacado en la home
                    </p>
                  </div>
                </div>
              </td>
              <td class="px-5 py-3 whitespace-nowrap">
                <span class="inline-flex items-center gap-1.5">
                  <span class="size-2 rounded-full" :class="brandColors[producto.categoria.color].bg" />
                  {{ producto.categoria.nombre }}
                </span>
              </td>
              <td class="px-5 py-3 text-right font-medium tabular-nums">
                {{ formatPrice(producto.precio) }}
              </td>
              <td class="px-5 py-3 text-right tabular-nums">
                {{ producto.cantidadMinima }}
              </td>
              <td class="max-w-56 truncate px-5 py-3 text-neutral-600">
                {{ producto.opciones.map(opcion => `${opcion.etiqueta} (${opcion.valores.length})`).join(', ') || '—' }}
              </td>
              <td class="px-5 py-3">
                <label class="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    class="peer sr-only"
                    :checked="producto.activo"
                    :disabled="visibilidad.cargando.value"
                    :aria-label="`Mostrar ${producto.nombre} en el sitio`"
                    @change="alternarActivo(producto)"
                  >
                  <span class="h-6 w-11 rounded-full bg-neutral-200 transition peer-checked:bg-emerald-500 peer-focus-visible:ring-2 peer-focus-visible:ring-ph-cyan" />
                  <span class="absolute left-0.5 size-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
                </label>
              </td>
              <td class="px-5 py-3 text-right">
                <div class="flex justify-end gap-1">
                  <button
                    type="button"
                    class="inline-flex size-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100"
                    :aria-label="`Editar ${producto.nombre}`"
                    @click="abrirFormulario(producto)"
                  >
                    <Icon name="lucide:pencil" />
                  </button>
                  <NuxtLink
                    v-if="producto.activo"
                    :to="`/productos/${producto.slug}`"
                    target="_blank"
                    class="inline-flex size-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100"
                    :aria-label="`Ver ${producto.nombre} en el sitio`"
                  >
                    <Icon name="lucide:external-link" />
                  </NuxtLink>
                  <button
                    v-if="user?.rol === 'admin'"
                    type="button"
                    class="inline-flex size-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-rose-600 disabled:opacity-40"
                    :disabled="baja.cargando.value"
                    :aria-label="`Eliminar ${producto.nombre}`"
                    @click="eliminar(producto)"
                  >
                    <Icon name="lucide:trash-2" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!productos.length && !pending">
              <td colspan="7" class="px-5 py-12 text-center text-sm text-neutral-500">
                {{ route.query.q || route.query.categoria ? 'No hay productos que coincidan.' : 'Todavía no hay productos cargados.' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </AdminPanel>

    <AdminDialog
      v-if="formulario.abierto"
      :titulo="formulario.id ? 'Editar producto' : 'Nuevo producto'"
      descripcion="Se publica en el catálogo del sitio."
      @cerrar="formulario.abierto = false"
    >
      <form class="space-y-4" @submit.prevent="guardar">
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium">Nombre</span>
          <input v-model="formulario.nombre" type="text" required maxlength="160" :class="campoClass" @input="alEscribirNombre">
        </label>

        <label class="block">
          <span class="mb-1.5 block text-sm font-medium">
            Slug <span class="font-normal text-neutral-400">la dirección en el sitio</span>
          </span>
          <input v-model="formulario.slug" type="text" required maxlength="160" pattern="[a-z0-9]+(-[a-z0-9]+)*" :class="campoClass">
        </label>

        <div class="grid gap-4 sm:grid-cols-2">
          <label class="block">
            <span class="mb-1.5 block text-sm font-medium">Categoría</span>
            <select v-model.number="formulario.categoriaId" required :class="campoClass">
              <option v-for="categoria in categorias" :key="categoria.id" :value="categoria.id">
                {{ categoria.nombre }}
              </option>
            </select>
          </label>
          <div>
            <span class="mb-1.5 block text-sm font-medium">Ícono</span>
            <AdminIconPicker v-model="formulario.icono" />
          </div>
        </div>

        <label class="block">
          <span class="mb-1.5 block text-sm font-medium">Descripción</span>
          <textarea
            v-model="formulario.descripcion"
            rows="3"
            required
            class="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20"
          />
        </label>

        <div class="grid gap-4 sm:grid-cols-2">
          <label class="block">
            <span class="mb-1.5 block text-sm font-medium">Precio base</span>
            <input v-model="formulario.precio" type="number" min="0" required :class="campoClass">
          </label>
          <label class="block">
            <span class="mb-1.5 block text-sm font-medium">Cantidad mínima</span>
            <input v-model="formulario.cantidadMinima" type="number" min="1" required :class="campoClass">
          </label>
        </div>

        <label class="block">
          <span class="mb-1.5 block text-sm font-medium">
            Imagen <span class="font-normal text-neutral-400">ruta en /public, opcional</span>
          </span>
          <input v-model="formulario.imagenUrl" type="text" maxlength="512" placeholder="/productos/taza.jpg" :class="campoClass">
        </label>

        <fieldset class="rounded-xl bg-ph-paper p-4">
          <legend class="px-1 text-sm font-medium">
            Variantes
          </legend>
          <div class="space-y-4">
            <div v-for="(opcion, indice) in formulario.opciones" :key="indice" class="rounded-xl bg-white p-3 ring-1 ring-black/5">
              <div class="flex items-center gap-2">
                <input
                  v-model="opcion.etiqueta"
                  type="text"
                  maxlength="60"
                  placeholder="Nombre de la variante (Talle, Modelo...)"
                  class="h-10 flex-1 rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-ph-cyan"
                >
                <button
                  type="button"
                  class="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-rose-600"
                  :aria-label="`Quitar variante ${opcion.etiqueta || indice + 1}`"
                  @click="formulario.opciones.splice(indice, 1)"
                >
                  <Icon name="lucide:trash-2" />
                </button>
              </div>
              <div class="mt-2 space-y-2 pl-1">
                <div v-for="(valor, indiceValor) in opcion.valores" :key="indiceValor" class="flex items-center gap-2">
                  <input
                    v-model="valor.etiqueta"
                    type="text"
                    maxlength="80"
                    placeholder="Opción"
                    class="h-9 flex-1 rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-ph-cyan"
                  >
                  <input
                    v-model="valor.extra"
                    type="number"
                    placeholder="Extra $"
                    class="h-9 w-28 rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-ph-cyan"
                    :aria-label="`Precio extra de ${valor.etiqueta || 'la opción'}`"
                  >
                  <button
                    type="button"
                    class="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-rose-600"
                    :aria-label="`Quitar opción ${valor.etiqueta || indiceValor + 1}`"
                    @click="opcion.valores.splice(indiceValor, 1)"
                  >
                    <Icon name="lucide:x" class="text-sm" />
                  </button>
                </div>
                <button type="button" class="text-xs font-medium text-neutral-500 hover:text-ph-ink" @click="agregarValor(opcion)">
                  + Agregar opción
                </button>
              </div>
            </div>
            <button
              type="button"
              class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white px-3 text-sm font-medium ring-1 ring-black/10 hover:ring-black/30"
              @click="agregarOpcion"
            >
              <Icon name="lucide:plus" /> Agregar variante
            </button>
          </div>
        </fieldset>

        <div class="grid gap-2 sm:grid-cols-2">
          <label class="flex items-center gap-2 text-sm">
            <input v-model="formulario.permiteTexto" type="checkbox" class="size-4 rounded accent-ph-ink"> Permite texto
          </label>
          <label class="flex items-center gap-2 text-sm">
            <input v-model="formulario.permiteArchivo" type="checkbox" class="size-4 rounded accent-ph-ink"> Permite archivo
          </label>
          <label class="flex items-center gap-2 text-sm">
            <input v-model="formulario.destacado" type="checkbox" class="size-4 rounded accent-ph-ink"> Destacado en la home
          </label>
          <label class="flex items-center gap-2 text-sm">
            <input v-model="formulario.activo" type="checkbox" class="size-4 rounded accent-ph-ink"> Visible en el sitio
          </label>
        </div>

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
