import { and, asc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { categoriasProducto } from '../../database/schema'

const consultaSchema = z.object({
  categoria: z.enum(categoriasProducto).optional(),
  destacado: z.enum(['true']).optional(),
})

// Catálogo público: solo productos activos
export default defineEventHandler(async (event) => {
  const { categoria, destacado } = await getValidatedQuery(event, consultaSchema.parse)
  const { productos } = tablas

  return useDb()
    .select({
      slug: productos.slug,
      nombre: productos.nombre,
      categoria: productos.categoria,
      descripcion: productos.descripcion,
      icono: productos.icono,
      imagenUrl: productos.imagenUrl,
      precio: productos.precio,
      cantidadMinima: productos.cantidadMinima,
      destacado: productos.destacado,
    })
    .from(productos)
    .where(and(
      eq(productos.activo, true),
      categoria ? eq(productos.categoria, categoria) : undefined,
      destacado ? eq(productos.destacado, true) : undefined,
    ))
    .orderBy(asc(productos.nombre))
})
