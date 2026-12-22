<script setup lang="ts">
const props = defineProps<{ error: unknown, titulo?: string }>()

const detalle = computed(() => mensajeError(props.error, 'No se pudieron cargar los datos'))
const esSesion = computed(() => (props.error as { statusCode?: number })?.statusCode === 401)
</script>

<template>
  <div class="rounded-2xl bg-white px-6 py-12 text-center ring-1 ring-black/5">
    <span class="inline-flex size-12 items-center justify-center rounded-xl bg-rose-50 text-2xl text-rose-600">
      <Icon name="lucide:triangle-alert" />
    </span>
    <h2 class="mt-4 font-semibold">
      {{ titulo ?? 'No pudimos cargar esta información' }}
    </h2>
    <p class="mx-auto mt-1 max-w-md text-sm text-neutral-500">
      {{ detalle }}
    </p>
    <NuxtLink
      v-if="esSesion"
      to="/admin/login"
      class="mt-5 inline-flex h-10 items-center rounded-xl bg-ph-ink px-4 text-sm font-medium text-white hover:bg-ph-magenta"
    >
      Iniciar sesión
    </NuxtLink>
    <button
      v-else
      type="button"
      class="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-ph-ink px-4 text-sm font-medium text-white hover:bg-ph-magenta"
      @click="refreshNuxtData()"
    >
      <Icon name="lucide:refresh-cw" /> Reintentar
    </button>
  </div>
</template>
