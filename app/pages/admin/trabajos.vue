<script setup lang="ts">
import type { ColorMarca } from '#shared/utils/marca'
import type { TrabajoAdmin, TrabajoGuardado } from '~/types/panel'

definePageMeta({ layout: 'admin', title: 'Trabajos' })
useSeoMeta({ title: 'Trabajos · Panel' })

const { user } = useUserSession()
const esAdmin = computed(() => user.value?.rol === 'admin')

const { data, pending, error, refresh } = await useFetch('/api/admin/trabajos', { key: 'panel-trabajos' })
const trabajos = computed(() => data.value ?? [])

const guardado = useAccion()
const baja = useAccion()
const orden = useAccion()

const formulario = reactive({
  abierto: false,
  id: null as number | null,
  titulo: '',
  etiqueta: '',
  icono: 'lucide:image',
  color: 'cyan' as ColorMarca,
  imagenUrl: '',
  activo: true,
})

function abrirFormulario(trabajo?: TrabajoAdmin) {
  formulario.id = trabajo?.id ?? null
  formulario.titulo = trabajo?.titulo ?? ''
  formulario.etiqueta = trabajo?.etiqueta ?? ''
  formulario.icono = trabajo?.icono ?? 'lucide:image'
  formulario.color = trabajo?.color ?? 'cyan'
  formulario.imagenUrl = trabajo?.imagenUrl ?? ''
  formulario.activo = trabajo?.activo ?? true
  guardado.error.value = ''
  formulario.abierto = true
}

async function guardar() {
  const cuerpo = {
    titulo: formulario.titulo.trim(),
    etiqueta: formulario.etiqueta.trim(),
    icono: formulario.icono.trim() || 'lucide:image',
    color: formulario.color,
    imagenUrl: formulario.imagenUrl.trim() || null,
    activo: formulario.activo,
    ...(formulario.id ? {} : { orden: trabajos.value.length + 1 }),
  }

  const resultado = await guardado.ejecutar(() => formulario.id
    ? $fetch<TrabajoGuardado>(`/api/admin/trabajos/${formulario.id}`, { method: 'PATCH', body: cuerpo })
    : $fetch<TrabajoGuardado>('/api/admin/trabajos', { method: 'POST', body: cuerpo }))

  if (resultado) {
    formulario.abierto = false
    await refresh()
  }
}

async function eliminar(trabajo: TrabajoAdmin) {
  if (!confirm(`¿Eliminar "${trabajo.titulo}" de la galería?`)) return

  const ok = await baja.ejecutar(() => $fetch<null>(`/api/admin/trabajos/${trabajo.id}`, { method: 'DELETE' }))
  if (ok !== undefined) await refresh()
}

async function alternarActivo(trabajo: TrabajoAdmin) {
  const ok = await orden.ejecutar(() => $fetch<TrabajoGuardado>(`/api/admin/trabajos/${trabajo.id}`, {
    method: 'PATCH',
    body: { activo: !trabajo.activo },
  }))
  if (ok) await refresh()
}

async function mover(indice: number, direccion: -1 | 1) {
  const actual = trabajos.value[indice]
  const vecino = trabajos.value[indice + direccion]
  if (!actual || !vecino) return

  const ok = await orden.ejecutar(async () => {
    await $fetch<TrabajoGuardado>(`/api/admin/trabajos/${actual.id}`, { method: 'PATCH', body: { orden: vecino.orden } })
    await $fetch<TrabajoGuardado>(`/api/admin/trabajos/${vecino.id}`, { method: 'PATCH', body: { orden: actual.orden } })
    return true
  })
  if (ok) await refresh()
}

const campoClass = 'h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none transition focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20'
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center gap-3">
      <p class="text-sm text-neutral-500">
        La galería de trabajos recientes que se ve en la portada.
      </p>
      <p v-if="pending" class="inline-flex items-center gap-1.5 text-sm text-neutral-500">
        <Icon name="lucide:loader-circle" class="animate-spin" /> Cargando
      </p>
      <button
        type="button"
        class="ml-auto inline-flex h-11 items-center gap-2 rounded-xl bg-ph-ink px-4 text-sm font-medium text-white hover:bg-ph-magenta"
        @click="abrirFormulario()"
      >
        <Icon name="lucide:plus" /> Nuevo trabajo
      </button>
    </div>

    <p v-if="baja.error.value || orden.error.value" class="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
      <Icon name="lucide:triangle-alert" /> {{ baja.error.value || orden.error.value }}
    </p>

    <AdminErrorState v-if="error" :error="error" />

    <template v-else>
      <div v-if="trabajos.length" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="(trabajo, indice) in trabajos"
          :key="trabajo.id"
          class="overflow-hidden rounded-2xl bg-white ring-1 ring-black/5"
          :class="trabajo.activo ? '' : 'opacity-60'"
        >
          <div class="relative">
            <ProductArt
              :icon="trabajo.icono"
              :image="trabajo.imagenUrl ?? undefined"
              :color="trabajo.color"
              :alt="trabajo.titulo"
              wide
            />
            <span
              v-if="trabajo.etiqueta"
              class="absolute top-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-semibold shadow-sm"
              :class="brandColors[trabajo.color === 'yellow' ? 'ink' : trabajo.color].text"
            >
              {{ trabajo.etiqueta }}
            </span>
            <span v-if="!trabajo.activo" class="absolute top-3 right-3 rounded-full bg-neutral-800 px-2.5 py-1 text-xs font-medium text-white">
              Oculto
            </span>
          </div>
          <div class="flex items-start gap-2 p-4">
            <div class="min-w-0 flex-1">
              <h3 class="truncate font-medium">
                {{ trabajo.titulo }}
              </h3>
            </div>
            <div class="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                class="inline-flex size-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-ph-ink disabled:opacity-30"
                :disabled="indice === 0 || orden.cargando.value"
                :aria-label="`Adelantar ${trabajo.titulo}`"
                @click="mover(indice, -1)"
              >
                <Icon name="lucide:chevron-left" />
              </button>
              <button
                type="button"
                class="inline-flex size-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-ph-ink disabled:opacity-30"
                :disabled="indice === trabajos.length - 1 || orden.cargando.value"
                :aria-label="`Atrasar ${trabajo.titulo}`"
                @click="mover(indice, 1)"
              >
                <Icon name="lucide:chevron-right" />
              </button>
              <button
                type="button"
                class="inline-flex size-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100"
                :aria-label="trabajo.activo ? `Ocultar ${trabajo.titulo}` : `Mostrar ${trabajo.titulo}`"
                :disabled="orden.cargando.value"
                @click="alternarActivo(trabajo)"
              >
                <Icon :name="trabajo.activo ? 'lucide:eye' : 'lucide:eye-off'" />
              </button>
              <button
                type="button"
                class="inline-flex size-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100"
                :aria-label="`Editar ${trabajo.titulo}`"
                @click="abrirFormulario(trabajo)"
              >
                <Icon name="lucide:pencil" />
              </button>
              <button
                v-if="esAdmin"
                type="button"
                class="inline-flex size-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-rose-600 disabled:opacity-40"
                :disabled="baja.cargando.value"
                :aria-label="`Eliminar ${trabajo.titulo}`"
                @click="eliminar(trabajo)"
              >
                <Icon name="lucide:trash-2" />
              </button>
            </div>
          </div>
        </article>
      </div>

      <AdminPanel v-else-if="!pending">
        <p class="py-8 text-center text-sm text-neutral-500">
          Todavía no hay trabajos en la galería.
        </p>
      </AdminPanel>
    </template>

    <AdminDialog
      v-if="formulario.abierto"
      :titulo="formulario.id ? 'Editar trabajo' : 'Nuevo trabajo'"
      descripcion="Se muestra en la galería de la portada."
      @cerrar="formulario.abierto = false"
    >
      <form class="space-y-4" @submit.prevent="guardar">
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium">Título</span>
          <input v-model="formulario.titulo" type="text" required maxlength="160" placeholder="Tazas sublimadas para egresados" :class="campoClass">
        </label>
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium">
            Etiqueta <span class="font-normal text-neutral-400">el cartelito de la esquina</span>
          </span>
          <input v-model="formulario.etiqueta" type="text" maxlength="60" placeholder="Sublimación" :class="campoClass">
        </label>
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium">
            Imagen <span class="font-normal text-neutral-400">ruta en /public, opcional</span>
          </span>
          <input v-model="formulario.imagenUrl" type="text" maxlength="512" placeholder="/trabajos/tazas.jpg" :class="campoClass">
        </label>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <span class="mb-1.5 block text-sm font-medium">
              Ícono <span class="font-normal text-neutral-400">si no hay imagen</span>
            </span>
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
          <input v-model="formulario.activo" type="checkbox" class="size-4 rounded accent-ph-ink"> Visible en la portada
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
