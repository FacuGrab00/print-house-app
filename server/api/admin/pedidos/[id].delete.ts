import { eq } from 'drizzle-orm'

// Borra el pedido con sus ítems, pagos e historial. Para el día a día conviene usar el estado "cancelado".
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = await obtenerPedidoIdParam(event)
  const db = useDb()

  const existe = await db.query.pedidos.findFirst({ where: eq(tablas.pedidos.id, id), columns: { id: true } })
  if (!existe) throw noEncontrado('Pedido')

  await db.delete(tablas.pedidos).where(eq(tablas.pedidos.id, id))
  setResponseStatus(event, 204)
  return null
})
