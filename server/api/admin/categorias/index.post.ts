import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const datos = await readValidatedBody(event, categoriaSchema.parse)
  const db = useDb()

  await verificarSlugCategoria(db, datos.slug)
  const [creada] = await db.insert(tablas.categorias).values(datos).$returningId()

  setResponseStatus(event, 201)
  return db.query.categorias.findFirst({ where: eq(tablas.categorias.id, creada!.id) })
})
