<script setup lang="ts">
const props = withDefaults(defineProps<{
  modelValue: string
  disabled?: boolean
  /** Texto de ayuda del botón cuando no hay ícono elegido */
  placeholder?: string
}>(), { disabled: false, placeholder: 'Elegir ícono' })

const emit = defineEmits<{ 'update:modelValue': [string] }>()

const abierto = ref(false)
const busqueda = ref('')
const iconos = ref<string[]>([])
const total = ref(0)
const cargando = ref(false)
const claveManual = ref('')

// El panel se despliega en el lugar, no flota: así no lo recorta el diálogo
async function buscar() {
  cargando.value = true
  try {
    const respuesta = await $fetch<{ iconos: string[], total: number }>('/api/admin/iconos', {
      query: { q: busqueda.value.trim() || undefined },
    })
    iconos.value = respuesta.iconos
    total.value = respuesta.total
  }
  catch {
    iconos.value = []
    total.value = 0
  }
  finally {
    cargando.value = false
  }
}

let temporizador: ReturnType<typeof setTimeout> | undefined
watch(busqueda, () => {
  clearTimeout(temporizador)
  temporizador = setTimeout(buscar, 250)
})

onBeforeUnmount(() => clearTimeout(temporizador))

function alternar() {
  if (props.disabled) return
  abierto.value = !abierto.value
  if (abierto.value && !iconos.value.length) buscar()
}

function elegir(icono: string) {
  emit('update:modelValue', icono)
  abierto.value = false
}

function usarClaveManual() {
  const clave = claveManual.value.trim()
  if (!clave) return
  emit('update:modelValue', clave)
  claveManual.value = ''
  abierto.value = false
}
</script>

<template>
  <div>
    <button
      type="button"
      class="flex h-11 w-full items-center gap-3 rounded-xl border border-neutral-200 bg-white px-3 text-left text-sm transition hover:border-neutral-400 disabled:bg-neutral-50 disabled:text-neutral-500 disabled:hover:border-neutral-200"
      :disabled="disabled"
      :aria-expanded="abierto"
      @click="alternar"
    >
      <span class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-lg text-ph-ink">
        <Icon v-if="modelValue" :name="modelValue" />
        <Icon v-else name="lucide:image-off" class="text-neutral-400" />
      </span>
      <span class="min-w-0 flex-1 truncate" :class="modelValue ? '' : 'text-neutral-400'">
        {{ modelValue || placeholder }}
      </span>
      <Icon :name="abierto ? 'lucide:chevron-up' : 'lucide:chevron-down'" class="shrink-0 text-neutral-400" />
    </button>

    <div v-if="abierto" class="mt-2 rounded-xl border border-neutral-200 bg-white p-3">
      <div class="relative">
        <Icon name="lucide:search" class="absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400" />
        <input
          v-model="busqueda"
          type="search"
          placeholder="Buscar: taza, remera, regalo..."
          aria-label="Buscar ícono"
          class="h-10 w-full rounded-lg border border-neutral-200 pr-3 pl-9 text-sm outline-none focus:border-ph-cyan"
        >
      </div>

      <p class="mt-2 text-xs text-neutral-500">
        <template v-if="cargando">
          Buscando...
        </template>
        <template v-else-if="!busqueda.trim()">
          Los más usados. Escribí para buscar entre todos.
        </template>
        <template v-else-if="total > iconos.length">
          {{ total }} resultados, se muestran los primeros {{ iconos.length }}.
        </template>
        <template v-else>
          {{ total }} {{ total === 1 ? 'resultado' : 'resultados' }}
        </template>
      </p>

      <div v-if="iconos.length" class="mt-2 grid max-h-56 grid-cols-6 gap-1 overflow-y-auto sm:grid-cols-8">
        <button
          v-for="icono in iconos"
          :key="icono"
          type="button"
          class="flex aspect-square items-center justify-center rounded-lg text-xl transition hover:bg-neutral-100"
          :class="icono === modelValue ? 'bg-ph-ink text-white hover:bg-ph-ink' : 'text-neutral-700'"
          :title="icono.replace('lucide:', '')"
          :aria-label="icono"
          @click="elegir(icono)"
        >
          <Icon :name="icono" />
        </button>
      </div>

      <p v-else-if="!cargando" class="mt-3 text-center text-sm text-neutral-500">
        No encontramos íconos para “{{ busqueda }}”.
      </p>

      <div class="mt-3 flex items-center gap-2 border-t border-black/5 pt-3">
        <input
          v-model="claveManual"
          type="text"
          placeholder="O pegá otra clave: simple-icons:instagram"
          aria-label="Usar otra clave de ícono"
          class="h-9 min-w-0 flex-1 rounded-lg border border-neutral-200 px-3 text-sm outline-none focus:border-ph-cyan"
          @keydown.enter.prevent="usarClaveManual"
        >
        <button
          type="button"
          class="inline-flex h-9 shrink-0 items-center rounded-lg px-3 text-sm font-medium ring-1 ring-black/10 hover:ring-black/30 disabled:opacity-40"
          :disabled="!claveManual.trim()"
          @click="usarClaveManual"
        >
          Usar
        </button>
      </div>
    </div>
  </div>
</template>
