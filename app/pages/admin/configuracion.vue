<script setup lang="ts">
import type { ColorMarca } from '#shared/utils/marca'
import type { ConfiguracionAdmin } from '~/types/panel'

definePageMeta({ layout: 'admin', title: 'Configuración' })
useSeoMeta({ title: 'Configuración · Panel' })

const { user } = useUserSession()
const esAdmin = computed(() => user.value?.rol === 'admin')

const { data, error, refresh } = await useFetch<ConfiguracionAdmin>('/api/admin/configuracion', {
  key: 'panel-configuracion',
})

function desdeApi(config: ConfiguracionAdmin) {
  return {
    nombre: config.nombre,
    tagline: config.tagline,
    descripcion: config.descripcion,
    whatsapp: config.whatsapp,
    instagram: config.instagram,
    email: config.email,
    horario: config.horario,
    ubicacion: config.ubicacion,
    senaSugerida: config.senaSugerida,
    aliasPago: config.aliasPago,
    descuentosCantidad: config.descuentosCantidad.map(escala => ({ ...escala })),
    textosHome: { ...config.textosHome },
    pasos: config.pasos.map(paso => ({ ...paso })),
  }
}

const form = reactive(desdeApi(data.value!))

// Se compara contra lo guardado para saber si hay cambios sin aplicar
const guardado = ref(JSON.stringify(desdeApi(data.value!)))
const hayCambios = computed(() => JSON.stringify(form) !== guardado.value)

const accion = useAccion()
const exito = ref(false)

function agregarPaso() {
  form.pasos.push({ titulo: '', texto: '', icono: 'lucide:check', color: 'cyan' as ColorMarca })
}

function agregarEscala() {
  const ultima = form.descuentosCantidad.at(-1)
  form.descuentosCantidad.push({
    desde: ultima ? ultima.desde * 2 : 10,
    porcentaje: ultima ? Math.min(90, ultima.porcentaje + 5) : 5,
  })
}

async function guardar() {
  exito.value = false

  const cuerpo = {
    ...form,
    senaSugerida: Math.round(Number(form.senaSugerida)) || 0,
    descuentosCantidad: form.descuentosCantidad
      .map(escala => ({ desde: Math.round(Number(escala.desde)) || 0, porcentaje: Math.round(Number(escala.porcentaje)) || 0 }))
      .filter(escala => escala.desde > 0),
    pasos: form.pasos.filter(paso => paso.titulo.trim()),
  }

  const actualizado = await accion.ejecutar(() => $fetch<ConfiguracionAdmin>('/api/admin/configuracion', {
    method: 'PATCH',
    body: cuerpo,
  }))

  if (actualizado) {
    Object.assign(form, desdeApi(actualizado))
    guardado.value = JSON.stringify(desdeApi(actualizado))
    exito.value = true
    // El sitio público lee los mismos datos: se refrescan para verlos al instante
    await refrescarNegocio()
    await refresh()
  }
}

function descartar() {
  Object.assign(form, JSON.parse(guardado.value))
  accion.error.value = ''
  exito.value = false
}

const inputClass = 'h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm outline-none transition focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20 disabled:bg-neutral-50 disabled:text-neutral-500'
</script>

<template>
  <AdminErrorState v-if="error" :error="error" />

  <form v-else class="space-y-6" @submit.prevent="guardar">
    <p v-if="!esAdmin" class="flex items-start gap-2 rounded-xl bg-ph-yellow-soft px-4 py-3 text-sm text-amber-900">
      <Icon name="lucide:info" class="mt-0.5 shrink-0" />
      Solo un administrador puede cambiar la configuración del negocio.
    </p>

    <!-- En pantallas anchas los paneles van en dos columnas para no dejar
         media pantalla vacía, pero cada campo mantiene un ancho legible. -->
    <div class="grid items-start gap-6 xl:grid-cols-2">
      <div class="space-y-6">
      <AdminPanel title="Datos del negocio" description="Se muestran en el sitio y se usan para los links de WhatsApp.">
        <div class="grid gap-4 sm:grid-cols-2">
          <label>
            <span class="mb-1.5 block text-sm font-medium">Nombre</span>
            <input v-model="form.nombre" type="text" required maxlength="120" :disabled="!esAdmin" :class="inputClass">
          </label>
          <label>
            <span class="mb-1.5 block text-sm font-medium">Descripción corta</span>
            <input v-model="form.tagline" type="text" maxlength="160" :disabled="!esAdmin" :class="inputClass">
          </label>
          <label class="sm:col-span-2">
            <span class="mb-1.5 block text-sm font-medium">Descripción</span>
            <textarea
              v-model="form.descripcion"
              rows="3"
              required
              :disabled="!esAdmin"
              class="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20 disabled:bg-neutral-50 disabled:text-neutral-500"
            />
          </label>
          <label>
            <span class="mb-1.5 block text-sm font-medium">
              WhatsApp <span class="font-normal text-neutral-400">solo números, con código de país</span>
            </span>
            <input
              v-model="form.whatsapp"
              type="tel"
              required
              inputmode="numeric"
              pattern="\d{8,20}"
              placeholder="5491122334455"
              :disabled="!esAdmin"
              :class="inputClass"
            >
          </label>
          <label>
            <span class="mb-1.5 block text-sm font-medium">Instagram</span>
            <input v-model="form.instagram" type="text" maxlength="60" placeholder="printhouse.impresiones" :disabled="!esAdmin" :class="inputClass">
          </label>
          <label>
            <span class="mb-1.5 block text-sm font-medium">Email</span>
            <input v-model="form.email" type="email" maxlength="191" placeholder="hola@printhouse.com" :disabled="!esAdmin" :class="inputClass">
          </label>
          <label>
            <span class="mb-1.5 block text-sm font-medium">Horario</span>
            <input v-model="form.horario" type="text" maxlength="120" :disabled="!esAdmin" :class="inputClass">
          </label>
          <label class="sm:col-span-2">
            <span class="mb-1.5 block text-sm font-medium">Ubicación</span>
            <input v-model="form.ubicacion" type="text" maxlength="160" placeholder="Ciudad, provincia" :disabled="!esAdmin" :class="inputClass">
          </label>
        </div>
      </AdminPanel>

      <AdminPanel title="Pagos" description="Cómo trabajan las señas.">
        <div class="grid gap-4 sm:grid-cols-2">
          <label>
            <span class="mb-1.5 block text-sm font-medium">
              Seña sugerida (%) <span class="font-normal text-neutral-400">se propone al cargar un pedido</span>
            </span>
            <input v-model.number="form.senaSugerida" type="number" min="0" max="100" :disabled="!esAdmin" :class="inputClass">
          </label>
          <label>
            <span class="mb-1.5 block text-sm font-medium">
              Alias / CBU <span class="font-normal text-neutral-400">se muestra al registrar un pago</span>
            </span>
            <input v-model="form.aliasPago" type="text" maxlength="120" placeholder="printhouse.mp" :disabled="!esAdmin" :class="inputClass">
          </label>
        </div>
      </AdminPanel>

      <AdminPanel title="Descuentos por cantidad" description="Se aplican automáticamente en el configurador del sitio.">
        <div class="space-y-3">
          <div v-for="(escala, indice) in form.descuentosCantidad" :key="indice" class="flex items-end gap-3">
            <label class="flex-1">
              <span class="mb-1.5 block text-xs font-medium text-neutral-500">Desde (unidades)</span>
              <input v-model.number="escala.desde" type="number" min="1" :disabled="!esAdmin" :class="inputClass">
            </label>
            <label class="flex-1">
              <span class="mb-1.5 block text-xs font-medium text-neutral-500">Descuento (%)</span>
              <input v-model.number="escala.porcentaje" type="number" min="0" max="90" :disabled="!esAdmin" :class="inputClass">
            </label>
            <button
              v-if="esAdmin"
              type="button"
              class="inline-flex size-11 items-center justify-center rounded-xl text-neutral-400 hover:bg-neutral-100 hover:text-rose-600"
              :aria-label="`Quitar el descuento desde ${escala.desde} unidades`"
              @click="form.descuentosCantidad.splice(indice, 1)"
            >
              <Icon name="lucide:trash-2" />
            </button>
          </div>
          <p v-if="!form.descuentosCantidad.length" class="text-sm text-neutral-500">
            Sin escalas: no se aplica ningún descuento por cantidad.
          </p>
          <button
            v-if="esAdmin"
            type="button"
            class="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium ring-1 ring-black/10 hover:ring-black/30"
            @click="agregarEscala"
          >
            <Icon name="lucide:plus" /> Agregar escala
          </button>
        </div>
      </AdminPanel>
      </div>

      <div class="space-y-6">
      <AdminPanel title="Textos de la portada" description="Lo que se lee en la página de inicio.">
        <div class="space-y-4">
          <div class="grid gap-4 sm:grid-cols-[1fr_auto]">
            <label class="block">
              <span class="mb-1.5 block text-sm font-medium">Título principal</span>
              <input v-model="form.textosHome.heroTitulo" type="text" maxlength="120" :disabled="!esAdmin" :class="inputClass">
            </label>
            <label class="block">
              <span class="mb-1.5 block text-sm font-medium">
                Palabra resaltada <span class="font-normal text-neutral-400">va subrayada</span>
              </span>
              <input v-model="form.textosHome.heroDestacado" type="text" maxlength="40" :disabled="!esAdmin" :class="inputClass">
            </label>
          </div>
          <label class="block">
            <span class="mb-1.5 block text-sm font-medium">Texto de presentación</span>
            <textarea
              v-model="form.textosHome.heroTexto"
              rows="2"
              maxlength="400"
              :disabled="!esAdmin"
              class="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20 disabled:bg-neutral-50 disabled:text-neutral-500"
            />
          </label>

          <div class="grid gap-4 border-t border-black/5 pt-4 sm:grid-cols-2">
            <label class="block">
              <span class="mb-1.5 block text-sm font-medium">Franja de empresas: título</span>
              <input v-model="form.textosHome.cantidadTitulo" type="text" maxlength="120" :disabled="!esAdmin" :class="inputClass">
            </label>
            <label class="block">
              <span class="mb-1.5 block text-sm font-medium">Franja de empresas: texto</span>
              <input v-model="form.textosHome.cantidadTexto" type="text" maxlength="400" :disabled="!esAdmin" :class="inputClass">
            </label>
            <label class="block">
              <span class="mb-1.5 block text-sm font-medium">Cierre: título</span>
              <input v-model="form.textosHome.cierreTitulo" type="text" maxlength="120" :disabled="!esAdmin" :class="inputClass">
            </label>
            <label class="block">
              <span class="mb-1.5 block text-sm font-medium">Cierre: texto</span>
              <input v-model="form.textosHome.cierreTexto" type="text" maxlength="400" :disabled="!esAdmin" :class="inputClass">
            </label>
          </div>
        </div>
      </AdminPanel>

      <AdminPanel title="Cómo pedir" description="Los pasos que se explican en la portada.">
        <div class="space-y-4">
          <div class="grid gap-4 sm:grid-cols-2">
            <label class="block">
              <span class="mb-1.5 block text-sm font-medium">Título de la sección</span>
              <input v-model="form.textosHome.pasosTitulo" type="text" maxlength="120" :disabled="!esAdmin" :class="inputClass">
            </label>
            <label class="block">
              <span class="mb-1.5 block text-sm font-medium">Bajada</span>
              <input v-model="form.textosHome.pasosTexto" type="text" maxlength="300" :disabled="!esAdmin" :class="inputClass">
            </label>
          </div>

          <div v-for="(paso, indice) in form.pasos" :key="indice" class="rounded-xl bg-ph-paper p-4">
            <div class="flex items-center gap-2">
              <span class="flex size-7 shrink-0 items-center justify-center rounded-lg text-sm font-semibold text-white" :class="brandColors[paso.color].bg">
                {{ indice + 1 }}
              </span>
              <input
                v-model="paso.titulo"
                type="text"
                maxlength="80"
                placeholder="Título del paso"
                :disabled="!esAdmin"
                class="h-10 flex-1 rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-ph-cyan disabled:bg-neutral-50 disabled:text-neutral-500"
              >
              <button
                v-if="esAdmin"
                type="button"
                class="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-neutral-400 hover:bg-white hover:text-rose-600"
                :aria-label="`Quitar el paso ${indice + 1}`"
                @click="form.pasos.splice(indice, 1)"
              >
                <Icon name="lucide:trash-2" />
              </button>
            </div>
            <div class="mt-2 space-y-2">
              <input
                v-model="paso.texto"
                type="text"
                maxlength="300"
                placeholder="Qué pasa en este paso"
                :disabled="!esAdmin"
                class="h-10 w-full rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-ph-cyan disabled:bg-neutral-50 disabled:text-neutral-500"
              >
              <div class="grid gap-2 sm:grid-cols-2">
                <AdminIconPicker v-model="paso.icono" :disabled="!esAdmin" />
                <select
                  v-model="paso.color"
                  :disabled="!esAdmin"
                  class="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-ph-cyan disabled:bg-neutral-50 disabled:text-neutral-500"
                  :aria-label="`Color del paso ${indice + 1}`"
                >
                  <option v-for="(etiqueta, id) in etiquetasColorMarca" :key="id" :value="id">
                    {{ etiqueta }}
                  </option>
                </select>
              </div>
            </div>
          </div>

          <button
            v-if="esAdmin"
            type="button"
            class="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium ring-1 ring-black/10 hover:ring-black/30"
            @click="agregarPaso"
          >
            <Icon name="lucide:plus" /> Agregar paso
          </button>
        </div>
      </AdminPanel>
      </div>
    </div>

    <p v-if="accion.error.value" class="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
      <Icon name="lucide:triangle-alert" /> {{ accion.error.value }}
    </p>
    <p v-else-if="exito" class="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
      <Icon name="lucide:circle-check" /> Configuración guardada.
    </p>

    <div v-if="esAdmin" class="flex justify-end gap-2">
      <button
        type="button"
        class="inline-flex h-11 items-center rounded-xl bg-white px-5 text-sm font-medium ring-1 ring-black/10 hover:ring-black/30 disabled:opacity-40"
        :disabled="!hayCambios || accion.cargando.value"
        @click="descartar"
      >
        Descartar
      </button>
      <button
        type="submit"
        class="inline-flex h-11 items-center gap-2 rounded-xl bg-ph-ink px-5 text-sm font-medium text-white hover:bg-ph-magenta disabled:opacity-40"
        :disabled="!hayCambios || accion.cargando.value"
      >
        <Icon :name="accion.cargando.value ? 'lucide:loader-circle' : 'lucide:check'" :class="accion.cargando.value && 'animate-spin'" />
        Guardar cambios
      </button>
    </div>
  </form>
</template>
