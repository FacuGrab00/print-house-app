import { asc, eq } from 'drizzle-orm'

// Categorías visibles del catálogo, en el orden configurado
export default defineEventHandler(async () => {
  const { categorias } = tablas
  return useDb()
    .select({
      slug: categorias.slug,
      nombre: categorias.nombre,
      descripcion: categorias.descripcion,
      destacados: categorias.destacados,
      icono: categorias.icono,
      color: categorias.color,
    })
    .from(categorias)
    .where(eq(categorias.activo, true))
    .orderBy(asc(categorias.orden), asc(categorias.nombre))
})
