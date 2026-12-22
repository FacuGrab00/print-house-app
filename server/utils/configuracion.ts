import { eq } from 'drizzle-orm'

/** La configuración vive siempre en la misma fila */
export const ID_CONFIGURACION = 1

/**
 * Configuración del negocio. Si la tabla todavía está vacía devuelve los
 * valores por defecto, para que el sitio funcione en una base recién creada.
 */
export async function obtenerConfiguracion(db: Database = useDb()) {
  const fila = await db.query.configuracion.findFirst({
    where: eq(tablas.configuracion.id, ID_CONFIGURACION),
  })
  return fila ?? { id: ID_CONFIGURACION, ...CONFIGURACION_POR_DEFECTO }
}
