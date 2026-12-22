import type { ConfiguracionPublica } from '~/types/panel'

/** Valores por defecto mientras la configuración no se cargó */
function porDefecto(): ConfiguracionPublica {
  const { senaSugerida, aliasPago, ...publico } = CONFIGURACION_POR_DEFECTO
  return publico
}

/**
 * Datos del negocio (nombre, contacto, descuentos). Los trae el plugin
 * `negocio` una sola vez por visita y quedan en el payload, así el sitio
 * los lee sin esperar ni volver a pedirlos en cada componente.
 */
export function useNegocio() {
  return useState<ConfiguracionPublica>('negocio', porDefecto)
}

export function useNegocioCargado() {
  return useState('negocio-cargado', () => false)
}

/** Vuelve a pedir la configuración: se usa después de guardarla en el panel */
export async function refrescarNegocio() {
  const negocio = useNegocio()
  negocio.value = await $fetch('/api/configuracion')
  useNegocioCargado().value = true
}
