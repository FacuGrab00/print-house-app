<script setup lang="ts">
import { categories, getCategory, products } from '~/data/catalog'

definePageMeta({ layout: 'admin', title: 'Productos' })
useSeoMeta({ title: 'Productos · Panel' })
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center gap-3">
      <div class="relative w-full sm:w-72">
        <Icon name="lucide:search" class="absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-400" />
        <input
          type="search"
          placeholder="Buscar productos"
          aria-label="Buscar productos"
          class="h-11 w-full rounded-xl border-0 bg-white pr-4 pl-10 text-sm ring-1 ring-black/5 outline-none focus:ring-2 focus:ring-ph-cyan/40"
        >
      </div>
      <select class="h-11 rounded-xl border-0 bg-white px-3 text-sm ring-1 ring-black/5 outline-none" aria-label="Filtrar por categoría">
        <option>Todas las categorías</option>
        <option v-for="category in categories" :key="category.id">
          {{ category.name }}
        </option>
      </select>
      <button type="button" class="ml-auto inline-flex h-11 items-center gap-2 rounded-xl bg-ph-ink px-4 text-sm font-medium text-white hover:bg-ph-magenta">
        <Icon name="lucide:plus" /> Nuevo producto
      </button>
    </div>

    <AdminPanel flush>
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
            <tr v-for="(product, index) in products" :key="product.slug" class="border-b border-black/5 last:border-0 hover:bg-neutral-50">
              <td class="px-5 py-3">
                <div class="flex items-center gap-3">
                  <NuxtImg v-if="product.image" :src="product.image" :alt="product.name" class="size-11 shrink-0 rounded-lg object-cover" />
                  <span
                    v-else
                    class="flex size-11 shrink-0 items-center justify-center rounded-lg text-xl text-ph-ink"
                    :class="brandColors[getCategory(product.category).color].soft"
                  >
                    <Icon :name="product.icon" />
                  </span>
                  <div>
                    <p class="font-medium whitespace-nowrap">
                      {{ product.name }}
                    </p>
                    <p v-if="product.bestseller" class="text-xs text-ph-magenta">
                      Destacado en la home
                    </p>
                  </div>
                </div>
              </td>
              <td class="px-5 py-3 whitespace-nowrap">
                <span class="inline-flex items-center gap-1.5">
                  <span class="size-2 rounded-full" :class="brandColors[getCategory(product.category).color].bg" />
                  {{ getCategory(product.category).name }}
                </span>
              </td>
              <td class="px-5 py-3 text-right font-medium tabular-nums">
                {{ formatPrice(product.price) }}
              </td>
              <td class="px-5 py-3 text-right tabular-nums">
                {{ product.minQty }}
              </td>
              <td class="px-5 py-3 whitespace-nowrap text-neutral-600">
                {{ product.options.map(option => `${option.label} (${option.choices.length})`).join(', ') }}
              </td>
              <td class="px-5 py-3">
                <label class="relative inline-flex cursor-pointer items-center">
                  <input type="checkbox" class="peer sr-only" :checked="index !== 3" :aria-label="`Mostrar ${product.name} en el sitio`">
                  <span class="h-6 w-11 rounded-full bg-neutral-200 transition peer-checked:bg-emerald-500 peer-focus-visible:ring-2 peer-focus-visible:ring-ph-cyan" />
                  <span class="absolute left-0.5 size-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
                </label>
              </td>
              <td class="px-5 py-3 text-right">
                <div class="flex justify-end gap-1">
                  <button type="button" class="inline-flex size-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100" :aria-label="`Editar ${product.name}`">
                    <Icon name="lucide:pencil" />
                  </button>
                  <NuxtLink
                    :to="`/productos/${product.slug}`"
                    target="_blank"
                    class="inline-flex size-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100"
                    :aria-label="`Ver ${product.name} en el sitio`"
                  >
                    <Icon name="lucide:external-link" />
                  </NuxtLink>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </AdminPanel>
  </div>
</template>
