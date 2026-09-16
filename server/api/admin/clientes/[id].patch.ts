import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = await obtenerIdParam(event)
  const datos = await readValidatedBody(event, clienteEdicionSchema.parse)
  const db = useDb()

  const existe = await db.query.clientes.findFirst({ where: eq(tablas.clientes.id, id), columns: { id: true } })
  if (!existe) throw noEncontrado('Cliente')

  await db.update(tablas.clientes).set(datos).where(eq(tablas.clientes.id, id))
  return db.query.clientes.findFirst({ where: eq(tablas.clientes.id, id) })
})
