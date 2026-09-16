import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)
  const pedidoId = await obtenerPedidoIdParam(event)
  const entrada = await readValidatedBody(event, pagoSchema.parse)
  const db = useDb()

  await db.transaction(async (tx) => {
    const pedido = await tx.query.pedidos.findFirst({ where: eq(tablas.pedidos.id, pedidoId) })
    if (!pedido) throw noEncontrado('Pedido')
    if (pedido.estado === 'cancelado') {
      throw createError({ statusCode: 409, statusMessage: 'No se pueden registrar pagos en un pedido cancelado' })
    }
    const saldo = pedido.total - pedido.pagado
    if (entrada.monto > saldo) {
      throw createError({ statusCode: 400, statusMessage: `El pago supera el saldo pendiente (${formatearMonto(saldo)})` })
    }

    await tx.insert(tablas.pagos).values({
      pedidoId,
      monto: entrada.monto,
      medio: entrada.medio,
      nota: entrada.nota,
      pagadoEn: entrada.pagadoEn ? new Date(entrada.pagadoEn) : new Date(),
      creadoPor: user.id,
    })
    await sincronizarPagado(tx, pedidoId)
    await registrarEvento(tx, {
      pedidoId,
      tipo: 'pago',
      mensaje: `Pago registrado por ${formatearMonto(entrada.monto)} (${entrada.medio})`,
      usuarioId: user.id,
    })
  })

  setResponseStatus(event, 201)
  return obtenerDetallePedido(db, pedidoId)
})
