<script setup lang="ts">
import type { ColorMarca } from '#shared/utils/marca'
import type { CategoriaAdmin, CategoriaGuardada } from '~/types/panel'

definePageMeta({ layout: 'admin', title: 'Categorías' })
useSeoMeta({ title: 'Categorías · Panel' })

const { user } = useUserSession()
const esAdmin = computed(() => user.value?.rol === 'admin')

const { data, pending, error, refresh } = await useFetch('/api/admin/categorias', { key: 'panel-categorias' })
const categorias = computed(() => data.value ?? [])

const guardado = useAccion()
const baja = useAccion()
const orden = useAccion()

const formulario = reactive({
  abierto: false,
  id: null as number | null,
  slug: '',
  nombre: '',
  descripcion: '',
  destacados: '',
  icono: 'lucide:package',
  color: 'cyan' as ColorMarca,
  activo: true,
})

function abrirFormulario(categoria?: CategoriaAdmin) {
  formulario.id = categoria?.id ?? null
  formulario.slug = categoria?.slug ?? ''
  formulario.nombre = categoria?.nombre ?? ''
  formulario.descripcion = categoria?.descripcion ?? ''
  formulario.destacados = categoria?.destacados.join(', ') ?? ''
  formulario.icono = categoria?.icono ?? 'lucide:package'
  formulario.color = categoria?.color ?? 'cyan'
  formulario.activo = categoria?.activo ?? true
  guardado.error.value = ''
  formulario.abierto = true
}

/** El slug se arma solo mientras la categoría es nueva */
function alEscribirNombre() {
  if (formulario.id) return
  formulario.slug = normalizeText(formulario.nombre).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

async function guardar() {
  const cuerpo = {
    slug: formulario.slug.trim(),
    nombre: formulario.nombre.trim(),
    descripcion: formulario.descripcion.trim(),
    destacados: formulario.destacados.split(',').map(valor => valor.trim()).filter(Boolean),
    icono: formulario.icono.trim() || 'lucide:package',
    color: formulario.color,
    activo: formulario.activo,
    // Una categoría nueva va al final
    ...(formulario.id ? {} : { orden: categorias.value.length + 1 }),
  }

  const resultado = await guardado.ejecutar(() => formulario.id
    ? $fetch<CategoriaGuardada>(`/api/admin/categorias/${formulario.id}`, { method: 'PATCH', body: cuerpo })
    : $fetch<CategoriaGuardada>('/api/admin/categorias', { method: 'POST', body: cuerpo }))

  if (resultado) {
    formulario.abierto = false
    await refresh()
    await refrescarNegocio()
  }
}

async function eliminar(categoria: CategoriaAdmin) {
  if (!confirm(`¿Eliminar la categoría "${categoria.nombre}"?`)) return

  const ok = await baja.ejecutar(() => $fetch<null>(`/api/admin/categorias/${categoria.id}`, { method: 'DELETE' }))
  if (ok !== undefined) {
    await refresh()
    await refrescarNegocio()
  }
}

async function alternarActivo(categoria: CategoriaAdmin) {
  const ok = await orden.ejecutar(() => $fetch<CategoriaGuardada>(`/api/admin/categorias/${categoria.id}`, {
    method: 'PATCH',
    body: { activo: !categoria.activo },
  }))
  if (ok) await refresh()
}

/** Intercambia el orden con la categoría de al lado */
async function mover(indice: number, direccion: -1 | 1) {
  const actual = categorias.value[indice]
  const vecina = categorias.value[indice + direccion]
  if (!actual || !vecina) return

  const ok = await orden.ejecutar(async () => {
    await $fetch<CategoriaGuardada>(`/api/admin/categorias/${actual.id}`, { method: 'PATCH', body: { orden: vecina.orden } })
    await $fetch<CategoriaGuardada>(`/api/admin/categorias/${vecina.id}`, { method: 'PATCH', body: { orden: actual.orden } })
    return true
  })
  if (ok) {
    await refresh()
    await refrescarNegocio()
  }
}

const campoClass = 'h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none transition focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20'
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center gap-3">
      <p class="text-sm text-neutral-500">
        Son las secciones del catálogo. El orden es el que se ve en la portada y en el sitio.
      </p>
      <p v-if="pending" class="inline-flex items-center gap-1.5 text-sm text-neutral-500">
        <Icon name="lucide:loader-circle" class="animate-spin" /> Cargando
      </p>
      <button
        v-if="esAdmin"
        type="button"
        class="ml-auto inline-flex h-11 items-center gap-2 rounded-xl bg-ph-ink px-4 text-sm font-medium text-white hover:bg-ph-magenta"
        @click="abrirFormulario()"
      >
        <Icon name="lucide:plus" /> Nueva categoría
      </button>
    </div>

    <p v-if="baja.error.value || orden.error.value" class="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
      <Icon name="lucide:triangle-alert" /> {{ baja.error.value || orden.error.value }}
    </p>

    <p v-if="!esAdmin" class="flex items-start gap-2 rounded-xl bg-ph-yellow-soft px-4 py-3 text-sm text-amber-900">
      <Icon name="lucide:info" class="mt-0.5 shrink-0" />
      Solo un administrador puede crear, editar o borrar categorías.
    </p>

    <AdminErrorState v-if="error" :error="error" />

    <AdminPanel v-else flush>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="text-left text-xs text-neutral-500">
            <tr class="border-b border-black/5">
              <th class="px-5 py-3 font-medium">
                Orden
              </th>
              <th class="px-5 py-3 font-medium">
                Categoría
              </th>
              <th class="px-5 py-3 font-medium">
                Destacados
              </th>
              <th class="px-5 py-3 text-right font-medium">
                Productos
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
            <tr v-for="(categoria, indice) in categorias" :key="categoria.id" class="border-b border-black/5 last:border-0 hover:bg-neutral-50">
              <td class="px-5 py-3">
                <div class="flex items-center gap-0.5">
                  <button
                    type="button"
                    class="inline-flex size-7 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-ph-ink disabled:opacity-30"
                    :disabled="indice === 0 || orden.cargando.value || !esAdmin"
                    :aria-label="`Subir ${categoria.nombre}`"
                    @click="mover(indice, -1)"
                  >
                    <Icon name="lucide:chevron-up" />
                  </button>
                  <button
                    type="button"
                    class="inline-flex size-7 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-ph-ink disabled:opacity-30"
                    :disabled="indice === categorias.length - 1 || orden.cargando.value || !esAdmin"
                    :aria-label="`Bajar ${categoria.nombre}`"
                    @click="mover(indice, 1)"
                  >
                    <Icon name="lucide:chevron-down" />
                  </button>
                </div>
              </td>
              <td class="px-5 py-3">
                <div class="flex items-center gap-3">
                  <span
                    class="flex size-11 shrink-0 items-center justify-center rounded-lg text-xl text-ph-ink"
                    :class="brandColors[categoria.color].soft"
                  >
                    <Icon :name="categoria.icono" />
                  </span>
                  <div class="min-w-0">
                    <p class="font-medium whitespace-nowrap">
                      {{ categoria.nombre }}
                    </p>
                    <p class="max-w-80 truncate text-xs text-neutral-500">
                      {{ categoria.descripcion || `/productos?categoria=${categoria.slug}` }}
                    </p>
                  </div>
                </div>
              </td>
              <td class="px-5 py-3 text-neutral-600">
                {{ categoria.destacados.join(' · ') || '—' }}
              </td>
              <td class="px-5 py-3 text-right tabular-nums">
                <NuxtLink
                  v-if="categoria.cantidadProductos"
                  :to="{ path: '/admin/productos', query: { categoria: String(categoria.id) } }"
                  class="hover:text-ph-magenta"
                >
                  {{ categoria.cantidadProductos }}
                </NuxtLink>
                <span v-else class="text-neutral-400">0</span>
              </td>
              <td class="px-5 py-3">
                <label class="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    class="peer sr-only"
                    :checked="categoria.activo"
                    :disabled="orden.cargando.value || !esAdmin"
                    :aria-label="`Mostrar ${categoria.nombre} en el sitio`"
                    @change="alternarActivo(categoria)"
                  >
                  <span class="h-6 w-11 rounded-full bg-neutral-200 transition peer-checked:bg-emerald-500 peer-focus-visible:ring-2 peer-focus-visible:ring-ph-cyan" />
                  <span class="absolute left-0.5 size-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
                </label>
              </td>
              <td class="px-5 py-3 text-right">
                <div class="flex justify-end gap-1">
                  <button
                    v-if="esAdmin"
                    type="button"
                    class="inline-flex size-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100"
                    :aria-label="`Editar ${categoria.nombre}`"
                    @click="abrirFormulario(categoria)"
                  >
                    <Icon name="lucide:pencil" />
                  </button>
                  <button
                    v-if="esAdmin"
                    type="button"
                    class="inline-flex size-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-rose-600 disabled:opacity-40"
                    :disabled="baja.cargando.value"
                    :aria-label="`Eliminar ${categoria.nombre}`"
                    @click="eliminar(categoria)"
                  >
                    <Icon name="lucide:trash-2" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!categorias.length && !pending">
              <td colspan="6" class="px-5 py-12 text-center text-sm text-neutral-500">
                Todavía no hay categorías.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </AdminPanel>

    <AdminDialog
      v-if="formulario.abierto"
      :titulo="formulario.id ? 'Editar categoría' : 'Nueva categoría'"
      @cerrar="formulario.abierto = false"
    >
      <form class="space-y-4" @submit.prevent="guardar">
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium">Nombre</span>
          <input v-model="formulario.nombre" type="text" required maxlength="80" :class="campoClass" @input="alEscribirNombre">
        </label>
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium">
            Slug <span class="font-normal text-neutral-400">la dirección en el sitio</span>
          </span>
          <input v-model="formulario.slug" type="text" required maxlength="60" pattern="[a-z0-9]+(-[a-z0-9]+)*" :class="campoClass">
        </label>
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium">Descripción</span>
          <textarea
            v-model="formulario.descripcion"
            rows="2"
            maxlength="300"
            class="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20"
          />
        </label>
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium">
            Destacados <span class="font-normal text-neutral-400">separados por coma, se ven en la portada</span>
          </span>
          <input v-model="formulario.destacados" type="text" placeholder="Tazas, Remeras, Almohadones" :class="campoClass">
        </label>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <span class="mb-1.5 block text-sm font-medium">Ícono</span>
            <AdminIconPicker v-model="formulario.icono" />
          </div>
          <label class="block">
            <span class="mb-1.5 block text-sm font-medium">Color</span>
            <select v-model="formulario.color" :class="campoClass">
              <option v-for="(etiqueta, id) in etiquetasColorMarca" :key="id" :value="id">
                {{ etiqueta }}
              </option>
            </select>
          </label>
        </div>
        <label class="flex items-center gap-2 text-sm">
          <input v-model="formulario.activo" type="checkbox" class="size-4 rounded accent-ph-ink"> Visible en el sitio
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
