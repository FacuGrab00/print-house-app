import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = await obtenerIdParam(event)
  const datos = await readValidatedBody(event, categoriaEdicionSchema.parse)
  const db = useDb()

  const existe = await db.query.categorias.findFirst({ where: eq(tablas.categorias.id, id), columns: { id: true } })
  if (!existe) throw noEncontrado('Categoría')
  if (datos.slug) await verificarSlugCategoria(db, datos.slug, id)

  await db.update(tablas.categorias).set(datos).where(eq(tablas.categorias.id, id))
  return db.query.categorias.findFirst({ where: eq(tablas.categorias.id, id) })
})
