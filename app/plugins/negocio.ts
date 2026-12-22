/**
 * Carga la configuración del negocio antes del primer render.
 * Se pide una sola vez: en SSR viaja en el payload y el cliente la reutiliza.
 */
export default defineNuxtPlugin({
  name: 'negocio',
  async setup() {
    const negocio = useNegocio()
    const cargado = useNegocioCargado()
    if (cargado.value) return

    try {
      negocio.value = await $fetch('/api/configuracion')
      cargado.value = true
    }
    catch {
      // Sin base disponible el sitio sigue andando con los valores por defecto
    }
  },
})
