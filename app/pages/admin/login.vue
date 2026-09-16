<script setup lang="ts">
definePageMeta({ layout: false })
useSeoMeta({ title: 'Ingresar · Panel' })

const inputClass = 'h-12 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm outline-none transition focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20'
</script>

<template>
  <div class="grid min-h-dvh lg:grid-cols-2">
    <div class="relative hidden overflow-hidden bg-ph-ink lg:block">
      <div class="halftone absolute inset-0 text-white opacity-10" />
      <div class="absolute -top-24 -left-24 size-96 rounded-full bg-ph-cyan" />
      <div class="absolute right-10 bottom-32 size-72 rounded-full bg-ph-magenta" />
      <div class="absolute top-1/3 right-1/3 size-40 rounded-full bg-ph-yellow" />
      <p class="absolute bottom-12 left-12 max-w-sm font-display text-4xl leading-tight text-white">
        Todo lo que imaginás, hecho a tu medida.
      </p>
    </div>

    <div class="flex items-center justify-center bg-ph-paper p-6">
      <form class="w-full max-w-sm" @submit.prevent="navigateTo('/admin')">
        <BrandLogo />
        <h1 class="mt-10 text-2xl font-semibold">
          Ingresá al panel
        </h1>
        <p class="mt-1 text-sm text-neutral-500">
          Gestioná pedidos, clientes y productos.
        </p>

        <div class="mt-8 space-y-4">
          <label class="block">
            <span class="mb-1.5 block text-sm font-medium">Email</span>
            <input type="email" autocomplete="email" :class="inputClass" placeholder="hola@printhouse.com">
          </label>
          <label class="block">
            <span class="mb-1.5 flex items-center justify-between text-sm font-medium">
              Contraseña
              <a href="#" class="font-normal text-neutral-500 hover:text-ph-ink">¿La olvidaste?</a>
            </span>
            <input type="password" autocomplete="current-password" :class="inputClass" placeholder="••••••••">
          </label>
        </div>

        <button type="submit" class="mt-6 flex h-12 w-full items-center justify-center rounded-xl bg-ph-ink font-medium text-white transition hover:bg-ph-magenta">
          Ingresar
        </button>

        <NuxtLink to="/" class="mt-6 flex items-center justify-center gap-1 text-sm text-neutral-500 hover:text-ph-ink">
          <Icon name="lucide:arrow-left" /> Volver al sitio
        </NuxtLink>
      </form>
    </div>
  </div>
</template>
