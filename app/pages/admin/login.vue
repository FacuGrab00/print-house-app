<script setup lang="ts">
definePageMeta({ layout: false })
useSeoMeta({ title: 'Ingresar · Panel' })

const inputClass = 'h-12 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm outline-none transition focus:border-ph-cyan focus:ring-2 focus:ring-ph-cyan/20'

const route = useRoute()
const { fetch: refreshSession } = useUserSession()

const googleErrors: Record<string, string> = {
  google_not_allowed: 'Esa cuenta de Google no tiene acceso al panel. Pedile a un administrador que te dé de alta.',
  google_unverified: 'El email de tu cuenta de Google no está verificado.',
  google_cancelled: 'Cancelaste el ingreso con Google.',
  google_error: 'No pudimos iniciar sesión con Google. Intentá de nuevo.',
}

const form = reactive({ email: '', password: '' })
const pending = ref(false)
const errorMessage = ref(googleErrors[String(route.query.error)] ?? '')

// Prototipo: cualquier botón entra al panel, sin validar ni pedir datos
const { modoPrototipo } = useRuntimeConfig().public

const googleLoginUrl = computed(() => {
  const redirect = safeAdminRedirect(route.query.redirect)
  return `/auth/google?redirect=${encodeURIComponent(redirect)}`
})

async function login() {
  if (modoPrototipo) {
    return navigateTo(safeAdminRedirect(route.query.redirect))
  }

  pending.value = true
  errorMessage.value = ''
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: form })
    await refreshSession()
    await navigateTo(safeAdminRedirect(route.query.redirect))
  }
  catch (error) {
    const { statusCode, statusMessage } = (error as { data?: { statusCode?: number, statusMessage?: string } }).data ?? {}
    errorMessage.value = statusCode === 401 || statusCode === 429
      ? statusMessage ?? 'No pudimos iniciar sesión.'
      : 'No pudimos iniciar sesión. Revisá los datos e intentá de nuevo.'
    form.password = ''
  }
  finally {
    pending.value = false
  }
}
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
      <form class="w-full max-w-sm" @submit.prevent="login">
        <BrandLogo />
        <h1 class="mt-10 text-2xl font-semibold">
          Ingresá al panel
        </h1>
        <p class="mt-1 text-sm text-neutral-500">
          Gestioná pedidos, clientes y productos.
        </p>

        <a
          :href="modoPrototipo ? '/admin' : googleLoginUrl"
          class="mt-8 flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-white text-sm font-medium ring-1 ring-black/10 transition hover:ring-black/30"
        >
          <svg viewBox="0 0 48 48" class="size-5" aria-hidden="true">
            <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z" />
            <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
            <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
          </svg>
          Continuar con Google
        </a>

        <div class="my-6 flex items-center gap-3 text-xs text-neutral-400">
          <span class="h-px flex-1 bg-neutral-200" />
          o con tu email
          <span class="h-px flex-1 bg-neutral-200" />
        </div>

        <div class="space-y-4">
          <label class="block">
            <span class="mb-1.5 block text-sm font-medium">Email</span>
            <input
              v-model="form.email"
              type="email"
              :required="!modoPrototipo"
              autocomplete="email"
              :class="inputClass"
              placeholder="hola@printhouse.com"
            >
          </label>
          <label class="block">
            <span class="mb-1.5 block text-sm font-medium">Contraseña</span>
            <input
              v-model="form.password"
              type="password"
              :required="!modoPrototipo"
              autocomplete="current-password"
              :class="inputClass"
              placeholder="••••••••"
            >
          </label>
        </div>

        <p
          v-if="errorMessage"
          role="alert"
          class="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <Icon name="lucide:circle-alert" class="shrink-0" />
          {{ errorMessage }}
        </p>

        <button
          type="submit"
          :disabled="pending"
          class="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-ph-ink font-medium text-white transition hover:bg-ph-magenta disabled:cursor-wait disabled:opacity-70"
        >
          <Icon v-if="pending" name="lucide:loader-circle" class="animate-spin" />
          {{ pending ? 'Ingresando...' : 'Ingresar' }}
        </button>

        <NuxtLink to="/" class="mt-6 flex items-center justify-center gap-1 text-sm text-neutral-500 hover:text-ph-ink">
          <Icon name="lucide:arrow-left" /> Volver al sitio
        </NuxtLink>
      </form>
    </div>
  </div>
</template>
