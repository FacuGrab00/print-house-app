<script setup lang="ts">
defineProps<{ title: string }>()
defineEmits<{ toggleMenu: [] }>()

const route = useRoute()

// Busca por código de pedido (PH-1045) o por nombre de cliente
const busqueda = ref(typeof route.query.q === 'string' ? route.query.q : '')

watch(() => route.query.q, (valor) => {
  busqueda.value = typeof valor === 'string' ? valor : ''
})

function buscar() {
  const q = busqueda.value.trim()
  return navigateTo({ path: '/admin/pedidos', query: q ? { q } : {} })
}
</script>

<template>
  <header class="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-black/5 bg-white/90 px-4 backdrop-blur sm:px-6">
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
      <form class="relative hidden md:block" role="search" @submit.prevent="buscar">
        <Icon name="lucide:search" class="absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-400" />
        <input
          v-model="busqueda"
          type="search"
          placeholder="Buscar pedido o cliente..."
          aria-label="Buscar pedido o cliente"
          class="h-10 w-64 rounded-xl border border-neutral-200 bg-neutral-50 pr-4 pl-10 text-sm outline-none transition focus:border-ph-cyan focus:bg-white focus:ring-2 focus:ring-ph-cyan/20"
          @search="buscar"
        >
      </form>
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
