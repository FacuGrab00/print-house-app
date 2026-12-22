<script setup lang="ts">
defineProps<{ titulo: string, descripcion?: string }>()
const emit = defineEmits<{ cerrar: [] }>()

function alPresionar(evento: KeyboardEvent) {
  if (evento.key === 'Escape') emit('cerrar')
}

// Mientras el diálogo está abierto no se desplaza el fondo
onMounted(() => {
  document.body.style.overflow = 'hidden'
  window.addEventListener('keydown', alPresionar)
})

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', alPresionar)
})
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
    <div class="absolute inset-0 bg-black/40" @click="emit('cerrar')" />
    <div
      role="dialog"
      aria-modal="true"
      :aria-label="titulo"
      class="relative max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-xl sm:max-w-lg sm:rounded-2xl"
    >
      <header class="sticky top-0 flex items-start gap-3 border-b border-black/5 bg-white px-5 py-4">
        <div>
          <h2 class="font-semibold">
            {{ titulo }}
          </h2>
          <p v-if="descripcion" class="text-sm text-neutral-500">
            {{ descripcion }}
          </p>
        </div>
        <button
          type="button"
          class="ml-auto inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100"
          aria-label="Cerrar"
          @click="emit('cerrar')"
        >
          <Icon name="lucide:x" />
        </button>
      </header>
      <div class="p-5">
        <slot />
      </div>
    </div>
  </div>
</template>
