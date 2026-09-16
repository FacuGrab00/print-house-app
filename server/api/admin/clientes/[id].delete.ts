import { count, eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = await obtenerIdParam(event)
  const db = useDb()

  const existe = await db.query.clientes.findFirst({ where: eq(tablas.clientes.id, id), columns: { id: true } })
  if (!existe) throw noEncontrado('Cliente')

  const [conteo] = await db.select({ total: count() }).from(tablas.pedidos).where(eq(tablas.pedidos.clienteId, id))
  if (conteo?.total) {
    throw createError({ statusCode: 409, statusMessage: 'No se puede eliminar un cliente que tiene pedidos' })
  }

  await db.delete(tablas.clientes).where(eq(tablas.clientes.id, id))
  setResponseStatus(event, 204)
  return null
})
