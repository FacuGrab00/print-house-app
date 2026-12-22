import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = await obtenerIdParam(event)
  const datos = await readValidatedBody(event, trabajoEdicionSchema.parse)
  const db = useDb()

  const existe = await db.query.trabajos.findFirst({ where: eq(tablas.trabajos.id, id), columns: { id: true } })
  if (!existe) throw noEncontrado('Trabajo')

  await db.update(tablas.trabajos).set(datos).where(eq(tablas.trabajos.id, id))
  return db.query.trabajos.findFirst({ where: eq(tablas.trabajos.id, id) })
})
