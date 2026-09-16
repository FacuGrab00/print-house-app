import { desc, eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = await obtenerIdParam(event)

  const cliente = await useDb().query.clientes.findFirst({
    where: eq(tablas.clientes.id, id),
    with: {
      pedidos: {
        orderBy: desc(tablas.pedidos.creadoEn),
        columns: { id: true, estado: true, total: true, pagado: true, fechaEntrega: true, creadoEn: true },
      },
    },
  })
  if (!cliente) throw noEncontrado('Cliente')

  return { ...cliente, pedidos: cliente.pedidos.map(serializarPedido) }
})
