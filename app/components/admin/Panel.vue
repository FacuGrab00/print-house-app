<script setup lang="ts">
withDefaults(defineProps<{ title?: string, description?: string, flush?: boolean }>(), {
  title: undefined,
  description: undefined,
  flush: false,
})
</script>

<template>
  <section class="rounded-2xl bg-white ring-1 ring-black/5">
    <header v-if="title || $slots.actions" class="flex flex-wrap items-center gap-3 border-b border-black/5 px-5 py-4">
      <div>
        <h2 class="font-semibold">
          {{ title }}
        </h2>
        <p v-if="description" class="text-sm text-neutral-500">
          {{ description }}
        </p>
      </div>
      <div class="ml-auto flex items-center gap-2">
        <slot name="actions" />
      </div>
    </header>
    <div :class="flush ? '' : 'p-5'">
      <slot />
    </div>
  </section>
</template>
