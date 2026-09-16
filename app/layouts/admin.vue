<script setup lang="ts">
const route = useRoute()
const menuOpen = ref(false)
const title = computed(() => String(route.meta.title ?? 'Panel'))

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

    <div class="lg:pl-64">
      <AdminTopbar :title="title" @toggle-menu="menuOpen = true" />
      <main class="p-4 sm:p-6">
        <slot />
      </main>
    </div>
  </div>
</template>
