<script setup lang="ts">
defineEmits<{ navigate: [] }>()

const route = useRoute()
const { clear } = useUserSession()
const user = useUsuarioPanel()

const etiquetasRol = { admin: 'Administrador', equipo: 'Equipo' }

async function logout() {
  await clear()
  await navigateTo('/admin/login')
}
// Comparte la petición con la pantalla de resumen
const { data: resumen } = useResumen()
const pedidosNuevos = computed(() => resumen.value?.pedidosPorEstado.nuevo ?? 0)

const links = computed(() => [
  { label: 'Resumen', to: '/admin', icon: 'lucide:layout-dashboard' },
  { label: 'Pedidos', to: '/admin/pedidos', icon: 'lucide:package', badge: pedidosNuevos.value },
  { label: 'Calendario', to: '/admin/calendario', icon: 'lucide:calendar-days' },
  { label: 'Clientes', to: '/admin/clientes', icon: 'lucide:users' },
  { label: 'Productos', to: '/admin/productos', icon: 'lucide:tag' },
  { label: 'Categorías', to: '/admin/categorias', icon: 'lucide:shapes' },
  { label: 'Trabajos', to: '/admin/trabajos', icon: 'lucide:images' },
  { label: 'Configuración', to: '/admin/configuracion', icon: 'lucide:settings' },
])

function isActive(to: string) {
  return to === '/admin' ? route.path === '/admin' : route.path.startsWith(to)
}
</script>

<template>
  <aside class="flex h-full w-64 flex-col bg-ph-ink text-white">
    <div class="h-1 cmyk-gradient" />
    <div class="px-5 py-5">
      <NuxtLink to="/admin" class="[&_.text-neutral-500]:text-neutral-400" @click="$emit('navigate')">
        <BrandLogo />
      </NuxtLink>
    </div>

    <nav class="flex-1 space-y-1 px-3">
      <NuxtLink
        v-for="link in links"
        :key="link.to"
        :to="link.to"
        class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition"
        :class="isActive(link.to) ? 'bg-white text-ph-ink' : 'text-neutral-300 hover:bg-white/10 hover:text-white'"
        @click="$emit('navigate')"
      >
        <Icon :name="link.icon" class="text-lg" />
        {{ link.label }}
        <span
          v-if="link.badge"
          class="ml-auto rounded-full bg-ph-magenta px-2 py-0.5 text-[11px] font-semibold text-white"
        >
          {{ link.badge }}
        </span>
      </NuxtLink>
    </nav>

    <div class="space-y-3 p-3">
      <NuxtLink
        to="/"
        target="_blank"
        class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-neutral-300 transition hover:bg-white/10 hover:text-white"
      >
        <Icon name="lucide:external-link" class="text-lg" />
        Ver sitio
      </NuxtLink>
      <div class="flex items-center gap-3 rounded-xl bg-white/5 p-3">
        <img
          v-if="user?.avatarUrl"
          :src="user.avatarUrl"
          :alt="user.nombre"
          referrerpolicy="no-referrer"
          class="size-9 shrink-0 rounded-full object-cover"
        >
        <AdminAvatar v-else :name="user?.nombre ?? 'Usuario'" class="bg-ph-yellow text-ph-ink" />
        <div class="min-w-0 text-sm">
          <p class="truncate font-medium">
            {{ user?.nombre }}
          </p>
          <p class="truncate text-xs text-neutral-400">
            {{ user ? etiquetasRol[user.rol] : '' }}
          </p>
        </div>
        <button
          type="button"
          class="ml-auto inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/10 hover:text-white"
          aria-label="Cerrar sesión"
          title="Cerrar sesión"
          @click="logout"
        >
          <Icon name="lucide:log-out" />
        </button>
      </div>
    </div>
  </aside>
</template>
