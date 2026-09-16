import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)
  const entrada = await readValidatedBody(event, pedidoSchema.parse)
  const db = useDb()

  const pedidoId = await db.transaction(async (tx) => {
    let clienteId = entrada.clienteId
    if (clienteId) {
      const existe = await tx.query.clientes.findFirst({ where: eq(tablas.clientes.id, clienteId), columns: { id: true } })
      if (!existe) throw createError({ statusCode: 400, statusMessage: 'El cliente no existe' })
    }
    else {
      const [creado] = await tx.insert(tablas.clientes).values({ ...entrada.cliente!, etiquetas: [] }).$returningId()
      clienteId = creado!.id
    }

    const items = await resolverItems(tx, entrada.items)
    const totales = calcularTotales(items, entrada.descuento)
    if (entrada.sena && entrada.sena.monto > totales.total) {
      throw createError({ statusCode: 400, statusMessage: 'La seña no puede ser mayor al total' })
    }

    const [creado] = await tx.insert(tablas.pedidos).values({
      clienteId,
      estado: entrada.estado,
      canal: entrada.canal,
      entrega: entrada.entrega,
      fechaEntrega: entrada.fechaEntrega ?? null,
      notas: entrada.notas,
      notasInternas: entrada.notasInternas,
      ...totales,
      creadoPor: user.id,
    }).$returningId()
    const id = creado!.id

    await tx.insert(tablas.itemsPedido).values(items.map(item => ({ ...item, pedidoId: id })))
    await registrarEvento(tx, { pedidoId: id, tipo: 'creado', mensaje: 'Pedido creado', usuarioId: user.id })

    if (entrada.sena) {
      await tx.insert(tablas.pagos).values({ pedidoId: id, ...entrada.sena, nota: 'Seña', creadoPor: user.id })
      await sincronizarPagado(tx, id)
      await registrarEvento(tx, {
        pedidoId: id,
        tipo: 'pago',
        mensaje: `Seña registrada por ${formatearMonto(entrada.sena.monto)}`,
        usuarioId: user.id,
      })
    }

    return id
  })

  setResponseStatus(event, 201)
  return obtenerDetallePedido(db, pedidoId)
})
