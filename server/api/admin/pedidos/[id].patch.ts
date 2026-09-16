import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)
  const id = await obtenerPedidoIdParam(event)
  const entrada = await readValidatedBody(event, pedidoEdicionSchema.parse)
  const db = useDb()

  await db.transaction(async (tx) => {
    const pedido = await tx.query.pedidos.findFirst({ where: eq(tablas.pedidos.id, id) })
    if (!pedido) throw noEncontrado('Pedido')

    const { items: itemsEntrada, descuento, ...campos } = entrada
    const cambios: Partial<typeof tablas.pedidos.$inferInsert> = { ...campos }

    if (itemsEntrada || descuento !== undefined) {
      let items: { subtotal: number }[]
      if (itemsEntrada) {
        const resueltos = await resolverItems(tx, itemsEntrada)
        await tx.delete(tablas.itemsPedido).where(eq(tablas.itemsPedido.pedidoId, id))
        await tx.insert(tablas.itemsPedido).values(resueltos.map(item => ({ ...item, pedidoId: id })))
        items = resueltos
      }
      else {
        items = await tx.select({ subtotal: tablas.itemsPedido.subtotal }).from(tablas.itemsPedido).where(eq(tablas.itemsPedido.pedidoId, id))
      }

      const totales = calcularTotales(items, descuento ?? pedido.descuento)
      if (totales.total < pedido.pagado) {
        throw createError({ statusCode: 409, statusMessage: 'El nuevo total es menor a lo que ya se pagó' })
      }
      Object.assign(cambios, totales)
    }

    await tx.update(tablas.pedidos).set(cambios).where(eq(tablas.pedidos.id, id))

    if (entrada.estado && entrada.estado !== pedido.estado) {
      await registrarEvento(tx, {
        pedidoId: id,
        tipo: 'estado',
        mensaje: `Pasó de “${etiquetasEstado[pedido.estado]}” a “${etiquetasEstado[entrada.estado]}”`,
        usuarioId: user.id,
      })
    }

    if (Object.keys(entrada).some(campo => campo !== 'estado')) {
      await registrarEvento(tx, { pedidoId: id, tipo: 'editado', mensaje: 'Pedido editado', usuarioId: user.id })
    }
  })

  return obtenerDetallePedido(db, id)
})
