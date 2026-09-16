<script setup lang="ts">
defineProps<{ title: string }>()
defineEmits<{ toggleMenu: [] }>()
</script>

<template>
  <header class="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-black/5 bg-white/90 px-4 backdrop-blur sm:px-6">
    <button
      type="button"
      class="inline-flex size-10 items-center justify-center rounded-xl hover:bg-neutral-100 lg:hidden"
      aria-label="Abrir menú"
      @click="$emit('toggleMenu')"
    >
      <Icon name="lucide:menu" class="text-xl" />
    </button>

    <h1 class="text-lg font-semibold">
      {{ title }}
    </h1>

    <div class="ml-auto flex items-center gap-2">
      <div class="relative hidden md:block">
        <Icon name="lucide:search" class="absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-400" />
        <input
          type="search"
          placeholder="Buscar pedido o cliente..."
          aria-label="Buscar pedido o cliente"
          class="h-10 w-64 rounded-xl border border-neutral-200 bg-neutral-50 pr-4 pl-10 text-sm outline-none transition focus:border-ph-cyan focus:bg-white focus:ring-2 focus:ring-ph-cyan/20"
        >
      </div>
      <button
        type="button"
        class="relative inline-flex size-10 items-center justify-center rounded-xl hover:bg-neutral-100"
        aria-label="Notificaciones"
      >
        <Icon name="lucide:bell" class="text-lg" />
        <span class="absolute top-2.5 right-2.5 size-2 rounded-full bg-ph-magenta ring-2 ring-white" />
      </button>
      <NuxtLink
        to="/admin/pedidos/nuevo"
        class="inline-flex h-10 items-center gap-2 rounded-xl bg-ph-ink px-4 text-sm font-medium text-white transition hover:bg-ph-magenta"
      >
        <Icon name="lucide:plus" />
        <span class="hidden sm:inline">Nuevo pedido</span>
      </NuxtLink>
    </div>
  </header>
</template>
