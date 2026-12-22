import type { LocationQuery, LocationQueryRaw } from 'vue-router'

/**
 * Combina la query actual con los cambios y descarta los valores vacíos,
 * para que la URL solo lleve los filtros que están puestos.
 */
export function combinarQuery(actual: LocationQuery, cambios: LocationQueryRaw): LocationQueryRaw {
  return Object.fromEntries(
    Object.entries({ ...actual, ...cambios }).filter(([, valor]) => valor !== undefined && valor !== null && valor !== ''),
  )
}
