<script setup lang="ts">
import { products } from '~/data/catalog'
import { customers, orderStatuses } from '~/data/admin'

definePageMeta({ layout: 'admin', title: 'Nuevo pedido' })
useSeoMeta({ title: 'Nuevo pedido · Panel' })

const inputClass = 'h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm outline-none transition focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20'
</script>

<template>
  <form class="space-y-6" @submit.prevent>
    <NuxtLink to="/admin/pedidos" class="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-ph-ink">
      <Icon name="lucide:arrow-left" /> Pedidos
    </NuxtLink>

    <div class="grid gap-6 xl:grid-cols-3">
      <div class="space-y-6 xl:col-span-2">
        <AdminPanel title="Cliente" description="Elegí un cliente existente o cargá uno nuevo.">
          <div class="grid gap-4 sm:grid-cols-2">
            <label class="sm:col-span-2">
              <span class="mb-1.5 block text-sm font-medium">Buscar cliente</span>
              <select :class="inputClass">
                <option>Cliente nuevo</option>
                <option v-for="customer in customers" :key="customer.id">{{ customer.name }}</option>
              </select>
            </label>
            <label>
              <span class="mb-1.5 block text-sm font-medium">Nombre</span>
              <input type="text" :class="inputClass" placeholder="Nombre y apellido o empresa">
            </label>
            <label>
              <span class="mb-1.5 block text-sm font-medium">WhatsApp</span>
              <input type="tel" :class="inputClass" placeholder="+54 9 ...">
            </label>
            <label>
              <span class="mb-1.5 block text-sm font-medium">Instagram <span class="font-normal text-neutral-400">(opcional)</span></span>
              <input type="text" :class="inputClass" placeholder="@usuario">
            </label>
            <label>
              <span class="mb-1.5 block text-sm font-medium">Email <span class="font-normal text-neutral-400">(opcional)</span></span>
              <input type="email" :class="inputClass" placeholder="nombre@correo.com">
            </label>
          </div>
        </AdminPanel>

        <AdminPanel title="Productos">
          <div class="space-y-4">
            <div v-for="row in 2" :key="row" class="grid gap-3 rounded-xl bg-ph-paper p-4 sm:grid-cols-12">
              <label class="sm:col-span-5">
                <span class="mb-1.5 block text-xs font-medium text-neutral-500">Producto</span>
                <select :class="inputClass">
                  <option v-for="product in products" :key="product.slug">{{ product.name }}</option>
                </select>
              </label>
              <label class="sm:col-span-2">
                <span class="mb-1.5 block text-xs font-medium text-neutral-500">Cantidad</span>
                <input type="number" min="1" value="1" :class="inputClass">
              </label>
              <label class="sm:col-span-3">
                <span class="mb-1.5 block text-xs font-medium text-neutral-500">Precio unit.</span>
                <input type="text" inputmode="numeric" :class="inputClass" placeholder="$ 0">
              </label>
              <div class="flex items-end sm:col-span-2">
                <button type="button" class="inline-flex h-11 w-full items-center justify-center rounded-xl text-neutral-400 hover:bg-white hover:text-rose-600" aria-label="Quitar producto">
                  <Icon name="lucide:trash-2" />
                </button>
              </div>
              <label class="sm:col-span-12">
                <span class="mb-1.5 block text-xs font-medium text-neutral-500">Detalle / personalización</span>
                <input type="text" :class="inputClass" placeholder="Modelo, colores, texto, talles...">
              </label>
            </div>
            <button type="button" class="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium ring-1 ring-black/10 hover:ring-black/30">
              <Icon name="lucide:plus" /> Agregar producto
            </button>
          </div>
        </AdminPanel>

        <AdminPanel title="Archivos e indicaciones">
          <label class="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-200 px-6 py-10 text-center hover:border-ph-cyan">
            <span class="flex size-12 items-center justify-center rounded-xl bg-ph-cyan-soft text-2xl text-ph-cyan">
              <Icon name="lucide:upload" />
            </span>
            <span class="text-sm font-medium">Arrastrá los archivos o hacé clic para subirlos</span>
            <span class="text-xs text-neutral-500">Logos, fotos o diseños · PNG, JPG, PDF, AI</span>
            <input type="file" multiple class="sr-only">
          </label>
          <label class="mt-4 block">
            <span class="mb-1.5 block text-sm font-medium">Indicaciones del cliente</span>
            <textarea rows="3" class="w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm outline-none focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20" placeholder="Lo que pidió el cliente..." />
          </label>
        </AdminPanel>
      </div>

      <div class="space-y-6">
        <AdminPanel title="Detalles">
          <div class="space-y-4">
            <label class="block">
              <span class="mb-1.5 block text-sm font-medium">Estado</span>
              <select :class="inputClass">
                <option v-for="status in orderStatuses" :key="status.id">{{ status.label }}</option>
              </select>
            </label>
            <label class="block">
              <span class="mb-1.5 block text-sm font-medium">Canal</span>
              <select :class="inputClass">
                <option>WhatsApp</option>
                <option>Instagram</option>
                <option>Sitio web</option>
                <option>En persona</option>
              </select>
            </label>
            <label class="block">
              <span class="mb-1.5 block text-sm font-medium">Fecha de entrega</span>
              <input type="date" :class="inputClass">
            </label>
            <fieldset>
              <legend class="mb-1.5 text-sm font-medium">
                Entrega
              </legend>
              <div class="grid grid-cols-2 gap-2">
                <label class="flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-200 px-3 py-2.5 text-sm has-checked:border-ph-ink has-checked:bg-ph-ink has-checked:text-white">
                  <input type="radio" name="delivery" checked class="sr-only"> <Icon name="lucide:store" /> Retiro
                </label>
                <label class="flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-200 px-3 py-2.5 text-sm has-checked:border-ph-ink has-checked:bg-ph-ink has-checked:text-white">
                  <input type="radio" name="delivery" class="sr-only"> <Icon name="lucide:truck" /> Envío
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
                  $ 0
                </dd>
              </div>
              <div class="flex justify-between">
                <dt class="text-neutral-500">
                  Descuento
                </dt>
                <dd class="tabular-nums">
                  $ 0
                </dd>
              </div>
              <div class="flex justify-between border-t border-black/5 pt-2 font-semibold">
                <dt>Total</dt>
                <dd class="tabular-nums">
                  $ 0
                </dd>
              </div>
            </dl>
            <label class="block">
              <span class="mb-1.5 block text-sm font-medium">Seña recibida</span>
              <input type="text" inputmode="numeric" :class="inputClass" placeholder="$ 0">
            </label>
            <label class="block">
              <span class="mb-1.5 block text-sm font-medium">Medio de pago</span>
              <select :class="inputClass">
                <option>Transferencia</option>
                <option>Efectivo</option>
                <option>Mercado Pago</option>
              </select>
            </label>
          </div>
        </AdminPanel>

        <div class="flex gap-2">
          <NuxtLink to="/admin/pedidos" class="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-white text-sm font-medium ring-1 ring-black/10 hover:ring-black/30">
            Cancelar
          </NuxtLink>
          <button type="submit" class="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-ph-ink text-sm font-medium text-white hover:bg-ph-magenta">
            <Icon name="lucide:check" /> Crear pedido
          </button>
        </div>
      </div>
    </div>
  </form>
</template>
