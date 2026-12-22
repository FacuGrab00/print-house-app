import { asc, count, eq } from 'drizzle-orm'

export default defineEventHandler(async () => {
  const { categorias, productos } = tablas

  return useDb()
    .select({
      id: categorias.id,
      slug: categorias.slug,
      nombre: categorias.nombre,
      descripcion: categorias.descripcion,
      destacados: categorias.destacados,
      icono: categorias.icono,
      color: categorias.color,
      orden: categorias.orden,
      activo: categorias.activo,
      // Para avisar en el panel que no se puede borrar si tiene productos
      cantidadProductos: count(productos.id),
    })
    .from(categorias)
    .leftJoin(productos, eq(productos.categoriaId, categorias.id))
    .groupBy(categorias.id)
    .orderBy(asc(categorias.orden), asc(categorias.nombre))
})
