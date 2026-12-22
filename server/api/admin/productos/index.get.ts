import { and, asc, eq, like, or } from 'drizzle-orm'
import { z } from 'zod'

const consultaSchema = z.object({
  q: z.string().trim().max(100).optional(),
  categoriaId: z.coerce.number().int().positive().optional(),
  activo: z.enum(['true', 'false']).transform(valor => valor === 'true').optional(),
})

export default defineEventHandler(async (event) => {
  const { q, categoriaId, activo } = await getValidatedQuery(event, consultaSchema.parse)
  const { productos, categorias } = tablas

  return useDb()
    .select({
      id: productos.id,
      slug: productos.slug,
      nombre: productos.nombre,
      categoriaId: productos.categoriaId,
      categoria: { slug: categorias.slug, nombre: categorias.nombre, color: categorias.color },
      descripcion: productos.descripcion,
      icono: productos.icono,
      imagenUrl: productos.imagenUrl,
      precio: productos.precio,
      cantidadMinima: productos.cantidadMinima,
      opciones: productos.opciones,
      permiteTexto: productos.permiteTexto,
      permiteArchivo: productos.permiteArchivo,
      destacado: productos.destacado,
      activo: productos.activo,
    })
    .from(productos)
    .innerJoin(categorias, eq(categorias.id, productos.categoriaId))
    .where(and(
      q ? or(like(productos.nombre, patronBusqueda(q)), like(productos.slug, patronBusqueda(q))) : undefined,
      categoriaId ? eq(productos.categoriaId, categoriaId) : undefined,
      activo === undefined ? undefined : eq(productos.activo, activo),
    ))
    .orderBy(asc(categorias.orden), asc(productos.nombre))
})
