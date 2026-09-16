import type { H3Event } from 'h3'
import { desc, eq, inArray, sql } from 'drizzle-orm'
import { z } from 'zod'
import type { EstadoPedido, Pedido, tiposEvento } from '../database/schema'

type ItemPedidoEntrada = z.infer<typeof itemPedidoSchema>

const DESFASE_CODIGO = 1000

export const etiquetasEstado: Record<EstadoPedido, string> = {
  nuevo: 'Nuevo',
  diseno: 'En diseño',
  aprobacion: 'Esperando aprobación',
  produccion: 'En producción',
  listo: 'Listo',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
}

// Los pedidos se muestran como "PH-1045"; en la base se guarda solo el número
export function codigoPedido(id: number) {
  return `PH-${id + DESFASE_CODIGO}`
}

export function interpretarCodigoPedido(valor: string) {
  const coincidencia = /^(PH-)?(\d+)$/i.exec(valor.trim())
  const id = coincidencia ? Number(coincidencia[2]) - (coincidencia[1] ? DESFASE_CODIGO : 0) : 0
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

export async function obtenerPedidoIdParam(event: H3Event) {
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.string() }).parse)
  const pedidoId = interpretarCodigoPedido(id)
  if (!pedidoId) throw noEncontrado('Pedido')
  return pedidoId
}

// Completa el nombre y el subtotal de cada ítem y verifica que los productos existan
export async function resolverItems(tx: Database | Transaction, items: ItemPedidoEntrada[]) {
  const ids = [...new Set(items.map(item => item.productoId).filter((id): id is number => Boolean(id)))]
  const encontrados = ids.length
    ? await tx.select({ id: tablas.productos.id, nombre: tablas.productos.nombre })
        .from(tablas.productos)
        .where(inArray(tablas.productos.id, ids))
    : []
  const nombres = new Map(encontrados.map(producto => [producto.id, producto.nombre]))

  return items.map((item, indice) => {
    if (item.productoId && !nombres.has(item.productoId)) {
      throw createError({ statusCode: 400, statusMessage: `El producto del ítem ${indice + 1} no existe` })
    }
    const nombreProducto = item.nombreProducto ?? (item.productoId ? nombres.get(item.productoId) : undefined)
    if (!nombreProducto) {
      throw createError({ statusCode: 400, statusMessage: `Falta el nombre del producto en el ítem ${indice + 1}` })
    }
    return {
      productoId: item.productoId ?? null,
      nombreProducto,
      detalle: item.detalle ?? null,
      cantidad: item.cantidad,
      precioUnitario: item.precioUnitario,
      subtotal: item.cantidad * item.precioUnitario,
    }
  })
}

export function calcularTotales(items: { subtotal: number }[], descuento: number) {
  const subtotal = items.reduce((total, item) => total + item.subtotal, 0)
  if (descuento > subtotal) {
    throw createError({ statusCode: 400, statusMessage: 'El descuento no puede ser mayor al subtotal' })
  }
  return { subtotal, descuento, total: subtotal - descuento }
}

export function serializarPedido<T extends Pick<Pedido, 'id' | 'total' | 'pagado'>>(pedido: T) {
  return { ...pedido, codigo: codigoPedido(pedido.id), saldo: pedido.total - pedido.pagado }
}

export async function registrarEvento(
  tx: Database | Transaction,
  datos: { pedidoId: number, tipo: (typeof tiposEvento)[number], mensaje: string, usuarioId?: number },
) {
  await tx.insert(tablas.eventosPedido).values({
    pedidoId: datos.pedidoId,
    tipo: datos.tipo,
    mensaje: datos.mensaje.slice(0, 255),
    creadoPor: datos.usuarioId ?? null,
  })
}

// Recalcula lo pagado a partir de los pagos registrados
export async function sincronizarPagado(tx: Database | Transaction, pedidoId: number) {
  const [fila] = await tx
    .select({ pagado: sql<string | null>`sum(${tablas.pagos.monto})` })
    .from(tablas.pagos)
    .where(eq(tablas.pagos.pedidoId, pedidoId))
  const pagado = Number(fila?.pagado ?? 0)
  await tx.update(tablas.pedidos).set({ pagado }).where(eq(tablas.pedidos.id, pedidoId))
  return pagado
}

export async function obtenerDetallePedido(db: Database | Transaction, id: number) {
  const pedido = await db.query.pedidos.findFirst({
    where: eq(tablas.pedidos.id, id),
    with: {
      cliente: true,
      items: true,
      pagos: {
        orderBy: desc(tablas.pagos.pagadoEn),
        with: { usuario: { columns: { id: true, nombre: true } } },
      },
      eventos: {
        orderBy: [desc(tablas.eventosPedido.creadoEn), desc(tablas.eventosPedido.id)],
        with: { usuario: { columns: { id: true, nombre: true } } },
      },
    },
  })
  if (!pedido) throw noEncontrado('Pedido')
  return serializarPedido(pedido)
}
