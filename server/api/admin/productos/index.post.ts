import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const datos = await readValidatedBody(event, productoSchema.parse)
  const db = useDb()

  await verificarSlugDisponible(db, datos.slug)
  const [creado] = await db.insert(tablas.productos).values(datos).$returningId()

  setResponseStatus(event, 201)
  return db.query.productos.findFirst({ where: eq(tablas.productos.id, creado!.id) })
})
