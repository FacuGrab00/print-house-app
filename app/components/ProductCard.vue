<script setup lang="ts">
import type { ProductoPublico } from '~/types/panel'

defineProps<{ producto: ProductoPublico }>()
</script>

<template>
  <NuxtLink :to="`/productos/${producto.slug}`" class="group block">
    <div class="relative overflow-hidden rounded-2xl ring-1 ring-black/5">
      <ProductArt
        :icon="producto.icono"
        :image="producto.imagenUrl ?? undefined"
        :color="producto.categoriaColor"
        :alt="producto.nombre"
        size="sm"
        class="transition duration-500 group-hover:scale-105"
      />
    </div>
    <div class="mt-3 text-center">
      <p class="text-xs text-neutral-400">
        {{ producto.categoriaNombre }}
      </p>
      <h3 class="mt-0.5 text-sm font-medium group-hover:text-ph-magenta">
        {{ producto.nombre }}
      </h3>
      <p class="mt-1 text-sm font-semibold">
        <span class="font-normal text-neutral-400">desde</span> {{ formatPrice(producto.precio) }}
      </p>
    </div>
  </NuxtLink>
</template>
