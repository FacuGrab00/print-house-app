<script setup lang="ts">
import { quantityDiscounts } from '~/data/catalog'

definePageMeta({ layout: 'admin', title: 'Configuración' })
useSeoMeta({ title: 'Configuración · Panel' })

const { business } = useAppConfig()
const inputClass = 'h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm outline-none transition focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20'
</script>

<template>
  <form class="max-w-3xl space-y-6" @submit.prevent>
    <AdminPanel title="Datos del negocio" description="Se muestran en el sitio y se usan para los links de WhatsApp.">
      <div class="grid gap-4 sm:grid-cols-2">
        <label>
          <span class="mb-1.5 block text-sm font-medium">Nombre</span>
          <input type="text" :value="business.name" :class="inputClass">
        </label>
        <label>
          <span class="mb-1.5 block text-sm font-medium">Descripción corta</span>
          <input type="text" :value="business.tagline" :class="inputClass">
        </label>
        <label>
          <span class="mb-1.5 block text-sm font-medium">WhatsApp</span>
          <input type="tel" :value="business.whatsapp" :class="inputClass">
        </label>
        <label>
          <span class="mb-1.5 block text-sm font-medium">Instagram</span>
          <input type="text" :value="business.instagram" :class="inputClass">
        </label>
        <label>
          <span class="mb-1.5 block text-sm font-medium">Email</span>
          <input type="email" :value="business.email" :class="inputClass" placeholder="hola@printhouse.com">
        </label>
        <label>
          <span class="mb-1.5 block text-sm font-medium">Horario</span>
          <input type="text" :value="business.hours" :class="inputClass">
        </label>
        <label class="sm:col-span-2">
          <span class="mb-1.5 block text-sm font-medium">Ubicación</span>
          <input type="text" :value="business.location" :class="inputClass" placeholder="Ciudad, provincia">
        </label>
      </div>
    </AdminPanel>

    <AdminPanel title="Descuentos por cantidad" description="Se aplican automáticamente en el configurador del sitio.">
      <div class="space-y-3">
        <div v-for="tier in [...quantityDiscounts].reverse()" :key="tier.min" class="flex items-end gap-3">
          <label class="flex-1">
            <span class="mb-1.5 block text-xs font-medium text-neutral-500">Desde (unidades)</span>
            <input type="number" :value="tier.min" :class="inputClass">
          </label>
          <label class="flex-1">
            <span class="mb-1.5 block text-xs font-medium text-neutral-500">Descuento (%)</span>
            <input type="number" :value="tier.off * 100" :class="inputClass">
          </label>
          <button type="button" class="inline-flex size-11 items-center justify-center rounded-xl text-neutral-400 hover:bg-neutral-100 hover:text-rose-600" aria-label="Quitar descuento">
            <Icon name="lucide:trash-2" />
          </button>
        </div>
        <button type="button" class="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium ring-1 ring-black/10 hover:ring-black/30">
          <Icon name="lucide:plus" /> Agregar escala
        </button>
      </div>
    </AdminPanel>

    <AdminPanel title="Pagos" description="Cómo trabajan las señas.">
      <div class="grid gap-4 sm:grid-cols-2">
        <label>
          <span class="mb-1.5 block text-sm font-medium">Seña sugerida (%)</span>
          <input type="number" value="50" :class="inputClass">
        </label>
        <label>
          <span class="mb-1.5 block text-sm font-medium">Alias / CBU para transferencias</span>
          <input type="text" :class="inputClass" placeholder="printhouse.mp">
        </label>
      </div>
    </AdminPanel>

    <div class="flex justify-end gap-2">
      <button type="button" class="inline-flex h-11 items-center rounded-xl bg-white px-5 text-sm font-medium ring-1 ring-black/10 hover:ring-black/30">
        Descartar
      </button>
      <button type="submit" class="inline-flex h-11 items-center gap-2 rounded-xl bg-ph-ink px-5 text-sm font-medium text-white hover:bg-ph-magenta">
        <Icon name="lucide:check" /> Guardar cambios
      </button>
    </div>
  </form>
</template>
