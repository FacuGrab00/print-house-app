<script setup lang="ts">
import { customers } from '~/data/admin'

definePageMeta({ layout: 'admin', title: 'Clientes' })
useSeoMeta({ title: 'Clientes · Panel' })
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center gap-3">
      <div class="relative w-full sm:w-72">
        <Icon name="lucide:search" class="absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-400" />
        <input
          type="search"
          placeholder="Buscar por nombre, teléfono o Instagram"
          aria-label="Buscar clientes"
          class="h-11 w-full rounded-xl border-0 bg-white pr-4 pl-10 text-sm ring-1 ring-black/5 outline-none focus:ring-2 focus:ring-ph-cyan/40"
        >
      </div>
      <select class="h-11 rounded-xl border-0 bg-white px-3 text-sm ring-1 ring-black/5 outline-none" aria-label="Filtrar por etiqueta">
        <option>Todas las etiquetas</option>
        <option>Frecuente</option>
        <option>Empresa</option>
        <option>Institución</option>
      </select>
      <button type="button" class="ml-auto inline-flex h-11 items-center gap-2 rounded-xl bg-ph-ink px-4 text-sm font-medium text-white hover:bg-ph-magenta">
        <Icon name="lucide:user-plus" /> Nuevo cliente
      </button>
    </div>

    <AdminPanel flush>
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
            <tr v-for="customer in customers" :key="customer.id" class="border-b border-black/5 last:border-0 hover:bg-neutral-50">
              <td class="px-5 py-3.5">
                <div class="flex items-center gap-3">
                  <AdminAvatar :name="customer.name" />
                  <div>
                    <p class="font-medium whitespace-nowrap">
                      {{ customer.name }}
                    </p>
                    <p v-if="customer.instagram" class="text-xs text-neutral-500">
                      @{{ customer.instagram }}
                    </p>
                  </div>
                </div>
              </td>
              <td class="px-5 py-3.5 whitespace-nowrap text-neutral-600">
                {{ customer.phone }}
                <p v-if="customer.email" class="text-xs text-neutral-500">
                  {{ customer.email }}
                </p>
              </td>
              <td class="px-5 py-3.5 text-right tabular-nums">
                {{ customer.orders }}
              </td>
              <td class="px-5 py-3.5 text-right font-medium tabular-nums">
                {{ formatPrice(customer.totalSpent) }}
              </td>
              <td class="px-5 py-3.5 whitespace-nowrap text-neutral-600">
                {{ formatDate(customer.lastOrder) }}
              </td>
              <td class="px-5 py-3.5">
                <div class="flex flex-wrap gap-1">
                  <span v-for="tag in customer.tags" :key="tag" class="rounded-full bg-neutral-100 px-2 py-0.5 text-xs whitespace-nowrap text-neutral-600">
                    {{ tag }}
                  </span>
                </div>
              </td>
              <td class="px-5 py-3.5 text-right">
                <div class="flex justify-end gap-1">
                  <a
                    :href="`https://wa.me/${customer.phone.replace(/\D/g, '')}`"
                    target="_blank"
                    rel="noopener"
                    class="inline-flex size-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-[#25d366]"
                    :aria-label="`Escribir a ${customer.name}`"
                  >
                    <Icon name="simple-icons:whatsapp" />
                  </a>
                  <button type="button" class="inline-flex size-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100" aria-label="Más acciones">
                    <Icon name="lucide:ellipsis" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </AdminPanel>
  </div>
</template>
