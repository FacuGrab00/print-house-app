import type { CategoriaPublica, TrabajoPublico } from '~/types/panel'

/**
 * Categorías visibles del catálogo. Comparten clave, así la portada, el
 * catálogo y el pie de página las piden una sola vez por visita.
 */
export function useCategorias() {
  return useFetch<CategoriaPublica[]>('/api/categorias', {
    key: 'categorias',
    default: () => [],
  })
}

/** Galería de trabajos de la portada */
export function useTrabajos() {
  return useFetch<TrabajoPublico[]>('/api/trabajos', {
    key: 'trabajos',
    default: () => [],
  })
}
