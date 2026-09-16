import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const { user } = await requireAdmin(event)
  const pedidoId = await obtenerPedidoIdParam(event)
  const { pagoId } = await getValidatedRouterParams(event, z.object({ pagoId: z.coerce.number().int().positive() }).parse)
  const db = useDb()

  await db.transaction(async (tx) => {
    const pago = await tx.query.pagos.findFirst({
      where: and(eq(tablas.pagos.id, pagoId), eq(tablas.pagos.pedidoId, pedidoId)),
    })
    if (!pago) throw noEncontrado('Pago')

    await tx.delete(tablas.pagos).where(eq(tablas.pagos.id, pagoId))
    await sincronizarPagado(tx, pedidoId)
    await registrarEvento(tx, {
      pedidoId,
      tipo: 'pago_eliminado',
      mensaje: `Pago eliminado por ${formatearMonto(pago.monto)}`,
      usuarioId: user.id,
    })
  })

  return obtenerDetallePedido(db, pedidoId)
})
