import type { ConfiguracionAdmin, Resumen } from '~/types/panel'

/** Texto legible de un error de la API (usa el statusMessage que manda el servidor) */
export function mensajeError(error: unknown, porDefecto = 'No se pudo completar la acción') {
  const datos = error as { statusMessage?: string, data?: { statusMessage?: string, message?: string } }
  return datos?.data?.statusMessage || datos?.statusMessage || datos?.data?.message || porDefecto
}

/**
 * Envuelve una llamada que modifica datos: deja el botón en "guardando",
 * guarda el mensaje de error si falla y evita disparos superpuestos.
 */
export function useAccion() {
  const cargando = ref(false)
  const error = ref('')

  async function ejecutar<T>(accion: () => Promise<T>): Promise<T | undefined> {
    if (cargando.value) return
    cargando.value = true
    error.value = ''
    try {
      return await accion()
    }
    catch (problema) {
      error.value = mensajeError(problema)
    }
    finally {
      cargando.value = false
    }
  }

  return { cargando, error, ejecutar }
}

/**
 * Métricas del panel. La barra lateral y el resumen comparten la misma clave,
 * así se pide una sola vez y se refresca en conjunto tras cada cambio.
 */
export const CLAVE_RESUMEN = 'panel-resumen'

export function useResumen() {
  return useFetch<Resumen>('/api/admin/resumen', { key: CLAVE_RESUMEN })
}

export function refrescarResumen() {
  return refreshNuxtData(CLAVE_RESUMEN)
}

/**
 * Configuración del negocio para el panel (incluye seña sugerida y alias de pago).
 * Comparte clave para pedirla una sola vez entre pantallas.
 */
export function useConfiguracionPanel() {
  return useFetch<ConfiguracionAdmin>('/api/admin/configuracion', { key: 'panel-configuracion' })
}
