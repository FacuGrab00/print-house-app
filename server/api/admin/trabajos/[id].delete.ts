import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = await obtenerIdParam(event)
  const db = useDb()

  const existe = await db.query.trabajos.findFirst({ where: eq(tablas.trabajos.id, id), columns: { id: true } })
  if (!existe) throw noEncontrado('Trabajo')

  await db.delete(tablas.trabajos).where(eq(tablas.trabajos.id, id))
  setResponseStatus(event, 204)
  return null
})
