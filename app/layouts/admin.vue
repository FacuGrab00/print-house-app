<script setup lang="ts">
const route = useRoute()
const menuOpen = ref(false)
const title = computed(() => String(route.meta.title ?? 'Panel'))

// Las pantallas que lo piden ocupan exactamente el alto de la ventana y manejan
// su propio desplazamiento adentro, en vez de estirar la página (ver el tablero
// de pedidos). Se activa con `definePageMeta({ altoCompleto: true })`.
const altoCompleto = computed(() => Boolean(route.meta.altoCompleto))

watch(() => route.fullPath, () => {
  menuOpen.value = false
})
</script>

<template>
  <div class="min-h-dvh bg-ph-paper">
    <div class="fixed inset-y-0 left-0 z-40 hidden lg:block">
      <AdminSidebar />
    </div>

    <div v-if="menuOpen" class="fixed inset-0 z-50 lg:hidden">
      <div class="absolute inset-0 bg-black/40" @click="menuOpen = false" />
      <div class="absolute inset-y-0 left-0">
        <AdminSidebar @navigate="menuOpen = false" />
      </div>
    </div>

    <div class="lg:pl-64" :class="altoCompleto ? 'flex h-dvh flex-col overflow-hidden' : ''">
      <AdminTopbar :title="title" @toggle-menu="menuOpen = true" />
      <main class="p-4 sm:p-6" :class="altoCompleto ? 'flex min-h-0 flex-1 flex-col' : ''">
        <slot />
      </main>
    </div>
  </div>
</template>
