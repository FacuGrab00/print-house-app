import type { EstadoPedido } from '../../server/database/schema.ts'

/** Nombre visible de cada estado. Lo usan el panel, la API y los scripts. */
export const etiquetasEstado: Record<EstadoPedido, string> = {
  nuevo: 'Nuevo',
  diseno: 'En diseño',
  aprobacion: 'Esperando aprobación',
  produccion: 'En producción',
  listo: 'Listo',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
}
