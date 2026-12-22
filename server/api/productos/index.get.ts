import { and, asc, eq, like, or } from 'drizzle-orm'
import { z } from 'zod'

const consultaSchema = z.object({
  // Slug de la categoría, que es lo que viaja en la URL del catálogo
  categoria: z.string().trim().max(60).optional(),
  destacado: z.enum(['true']).optional(),
  q: z.string().trim().max(100).optional(),
})

// Catálogo público: solo productos activos de categorías activas
export default defineEventHandler(async (event) => {
  const { categoria, destacado, q } = await getValidatedQuery(event, consultaSchema.parse)
  const { productos, categorias } = tablas

  return useDb()
    .select({
      slug: productos.slug,
      nombre: productos.nombre,
      categoria: categorias.slug,
      categoriaNombre: categorias.nombre,
      categoriaColor: categorias.color,
      descripcion: productos.descripcion,
      icono: productos.icono,
      imagenUrl: productos.imagenUrl,
      precio: productos.precio,
      cantidadMinima: productos.cantidadMinima,
      destacado: productos.destacado,
    })
    .from(productos)
    .innerJoin(categorias, eq(categorias.id, productos.categoriaId))
    .where(and(
      eq(productos.activo, true),
      eq(categorias.activo, true),
      categoria ? eq(categorias.slug, categoria) : undefined,
      destacado ? eq(productos.destacado, true) : undefined,
      q ? or(like(productos.nombre, patronBusqueda(q)), like(productos.descripcion, patronBusqueda(q))) : undefined,
    ))
    .orderBy(asc(productos.nombre))
})
