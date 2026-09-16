import { and, asc, eq, like, or } from 'drizzle-orm'
import { z } from 'zod'
import { categoriasProducto } from '../../../database/schema'

const consultaSchema = z.object({
  q: z.string().trim().max(100).optional(),
  categoria: z.enum(categoriasProducto).optional(),
  activo: z.enum(['true', 'false']).transform(valor => valor === 'true').optional(),
})

export default defineEventHandler(async (event) => {
  const { q, categoria, activo } = await getValidatedQuery(event, consultaSchema.parse)
  const { productos } = tablas

  return useDb().select().from(productos).where(and(
    q ? or(like(productos.nombre, patronBusqueda(q)), like(productos.slug, patronBusqueda(q))) : undefined,
    categoria ? eq(productos.categoria, categoria) : undefined,
    activo === undefined ? undefined : eq(productos.activo, activo),
  )).orderBy(asc(productos.categoria), asc(productos.nombre))
})
