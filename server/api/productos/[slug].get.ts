import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const { slug } = await getValidatedRouterParams(event, z.object({ slug: z.string().max(160) }).parse)
  const { productos, categorias } = tablas

  const [producto] = await useDb()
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
      opciones: productos.opciones,
      permiteTexto: productos.permiteTexto,
      permiteArchivo: productos.permiteArchivo,
      destacado: productos.destacado,
    })
    .from(productos)
    .innerJoin(categorias, eq(categorias.id, productos.categoriaId))
    .where(and(
      eq(productos.slug, slug),
      eq(productos.activo, true),
      eq(categorias.activo, true),
    ))
    .limit(1)

  if (!producto) throw noEncontrado('Producto')
  return producto
})
