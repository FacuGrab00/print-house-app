import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const datos = await readValidatedBody(event, trabajoSchema.parse)
  const db = useDb()

  const [creado] = await db.insert(tablas.trabajos).values(datos).$returningId()

  setResponseStatus(event, 201)
  return db.query.trabajos.findFirst({ where: eq(tablas.trabajos.id, creado!.id) })
})
