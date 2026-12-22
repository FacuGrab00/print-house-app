import { count, eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = await obtenerIdParam(event)
  const db = useDb()

  const existe = await db.query.categorias.findFirst({ where: eq(tablas.categorias.id, id), columns: { id: true } })
  if (!existe) throw noEncontrado('Categoría')

  const [conteo] = await db.select({ total: count() }).from(tablas.productos).where(eq(tablas.productos.categoriaId, id))
  if (conteo?.total) {
    throw createError({ statusCode: 409, statusMessage: 'No se puede eliminar una categoría que tiene productos' })
  }

  await db.delete(tablas.categorias).where(eq(tablas.categorias.id, id))
  setResponseStatus(event, 204)
  return null
})
