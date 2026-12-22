<script setup lang="ts">
import { estiloEstado } from '~/data/panel'

definePageMeta({ layout: 'admin', title: 'Calendario' })
useSeoMeta({ title: 'Calendario · Panel' })

const route = useRoute()
const router = useRouter()

const weekdays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const hoy = hoyISO()

const vista = computed(() => route.query.vista === 'semana' ? 'semana' : 'mes')

/** Día de referencia: el mes o la semana que se está mirando */
const referencia = computed(() => {
  const valor = route.query.dia
  return typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor) ? valor : hoy
})

// Rango visible: el mes completo desde el lunes de su primera semana,
// o los 7 días de la semana en la vista semanal.
const rango = computed(() => {
  if (vista.value === 'semana') {
    const desde = inicioSemanaISO(referencia.value)
    return { desde, hasta: sumarDiasISO(desde, 6), celdas: 7 }
  }
  // La grilla arranca el lunes de la semana del día 1 y se completa
  // con semanas enteras hasta cubrir el último día del mes.
  const primero = inicioMesISO(referencia.value)
  const desde = inicioSemanaISO(primero)
  const ultimo = sumarDiasISO(sumarMesesISO(primero, 1), -1)
  const celdas = Math.ceil((diasEntreISO(desde, ultimo) + 1) / 7) * 7
  return { desde, hasta: sumarDiasISO(desde, celdas - 1), celdas }
})

const { data, pending, error } = await useFetch('/api/admin/pedidos', {
  key: 'panel-calendario',
  query: computed(() => ({
    entregaDesde: rango.value.desde,
    entregaHasta: rango.value.hasta,
    orden: 'entrega',
    porPagina: 100,
  })),
})

const celdas = computed(() => Array.from({ length: rango.value.celdas }, (_, indice) => {
  const iso = sumarDiasISO(rango.value.desde, indice)
  return {
    iso,
    dia: Number(iso.slice(8)),
    delMes: vista.value === 'semana' || iso.slice(0, 7) === referencia.value.slice(0, 7),
    pedidos: (data.value?.datos ?? []).filter(pedido => pedido.fechaEntrega === iso),
  }
}))

const titulo = computed(() => {
  if (vista.value === 'semana') {
    const desde = rango.value.desde
    const hasta = rango.value.hasta
    return `${formatDate(desde)} – ${formatDate(hasta)}`
  }
  const nombre = new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${referencia.value}T00:00:00Z`))
  return nombre.charAt(0).toUpperCase() + nombre.slice(1)
})

function navegar(pasos: number) {
  const dia = vista.value === 'semana'
    ? sumarDiasISO(referencia.value, pasos * 7)
    : sumarMesesISO(inicioMesISO(referencia.value), pasos)
  return router.replace({ query: { ...route.query, dia } })
}

function irAHoy() {
  const query = { ...route.query }
  delete query.dia
  return router.replace({ query })
}

function cambiarVista(nueva: 'mes' | 'semana') {
  return router.replace({ query: { ...route.query, vista: nueva === 'mes' ? undefined : nueva } })
}

const sinEntregas = computed(() => !pending.value && !(data.value?.datos.length))
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center gap-3">
      <div class="flex items-center gap-1">
        <button
          type="button"
          class="inline-flex size-10 items-center justify-center rounded-xl bg-white ring-1 ring-black/5 hover:ring-black/20"
          :aria-label="vista === 'semana' ? 'Semana anterior' : 'Mes anterior'"
          @click="navegar(-1)"
        >
          <Icon name="lucide:chevron-left" />
        </button>
        <button
          type="button"
          class="inline-flex size-10 items-center justify-center rounded-xl bg-white ring-1 ring-black/5 hover:ring-black/20"
          :aria-label="vista === 'semana' ? 'Semana siguiente' : 'Mes siguiente'"
          @click="navegar(1)"
        >
          <Icon name="lucide:chevron-right" />
        </button>
      </div>
      <h2 class="text-xl font-semibold">
        {{ titulo }}
      </h2>
      <button
        type="button"
        class="h-10 rounded-xl bg-white px-4 text-sm font-medium ring-1 ring-black/5 hover:ring-black/20"
        @click="irAHoy"
      >
        Hoy
      </button>
      <p v-if="pending" class="inline-flex items-center gap-1.5 text-sm text-neutral-500">
        <Icon name="lucide:loader-circle" class="animate-spin" /> Cargando
      </p>
      <div class="ml-auto inline-flex rounded-xl bg-white p-1 ring-1 ring-black/5">
        <button
          v-for="opcion in (['mes', 'semana'] as const)"
          :key="opcion"
          type="button"
          class="h-9 rounded-lg px-3 text-sm font-medium capitalize transition"
          :class="vista === opcion ? 'bg-ph-ink text-white' : 'text-neutral-600 hover:bg-neutral-100'"
          @click="cambiarVista(opcion)"
        >
          {{ opcion }}
        </button>
      </div>
    </div>

    <AdminErrorState v-if="error" :error="error" />

    <template v-else>
      <p v-if="sinEntregas" class="rounded-xl bg-white px-4 py-3 text-sm text-neutral-500 ring-1 ring-black/5">
        No hay entregas agendadas en {{ vista === 'semana' ? 'esta semana' : 'este mes' }}.
      </p>

      <div class="overflow-x-auto rounded-2xl bg-white ring-1 ring-black/5">
        <div class="min-w-[720px]">
          <div class="grid grid-cols-7 border-b border-black/5">
            <div v-for="weekday in weekdays" :key="weekday" class="px-3 py-2.5 text-xs font-medium text-neutral-500">
              {{ weekday }}
            </div>
          </div>
          <div class="grid grid-cols-7">
            <div
              v-for="celda in celdas"
              :key="celda.iso"
              class="border-r border-b border-black/5 p-2 [&:nth-child(7n)]:border-r-0"
              :class="[vista === 'semana' ? 'min-h-64' : 'min-h-32', celda.delMes ? '' : 'bg-neutral-50']"
            >
              <span
                class="inline-flex size-7 items-center justify-center rounded-full text-sm"
                :class="[
                  celda.iso === hoy ? 'bg-ph-magenta font-semibold text-white' : '',
                  celda.delMes ? '' : 'text-neutral-400',
                ]"
              >
                {{ celda.dia }}
              </span>
              <div class="mt-1 space-y-1">
                <NuxtLink
                  v-for="pedido in celda.pedidos"
                  :key="pedido.id"
                  :to="`/admin/pedidos/${pedido.codigo}`"
                  class="flex items-center gap-1.5 truncate rounded-md px-1.5 py-1 text-xs hover:brightness-95"
                  :class="estiloEstado(pedido.estado).badge"
                  :title="`${pedido.codigo} · ${pedido.cliente.nombre}`"
                >
                  <span class="size-1.5 shrink-0 rounded-full" :class="estiloEstado(pedido.estado).dot" />
                  <span class="truncate">{{ pedido.cliente.nombre }}</span>
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
