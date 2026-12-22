import { and, asc, count, desc, eq, gt, gte, inArray, like, lt, lte, or, sql } from 'drizzle-orm'
import { z } from 'zod'
import { canalesPedido, estadosPedido } from '../../../database/schema'

const consultaSchema = paginacionSchema.extend({
  // Uno o varios estados separados por coma: ?estado=nuevo,diseno
  estado: z.string().optional().transform(valor => valor?.split(',').filter(Boolean))
    .pipe(z.array(z.enum(estadosPedido)).optional()),
  q: z.string().trim().max(100).optional(),
  canal: z.enum(canalesPedido).optional(),
  clienteId: z.coerce.number().int().positive().optional(),
  pago: z.enum(['sin_pago', 'con_sena', 'pagado']).optional(),
  entregaDesde: z.iso.date().optional(),
  entregaHasta: z.iso.date().optional(),
  orden: z.enum(['recientes', 'entrega']).default('recientes'),
})

export default defineEventHandler(async (event) => {
  const consulta = await getValidatedQuery(event, consultaSchema.parse)
  const { pedidos, clientes, itemsPedido } = tablas
  const db = useDb()

  const idPorCodigo = consulta.q ? interpretarCodigoPedido(consulta.q) : null

  const filtro = and(
    consulta.estado?.length ? inArray(pedidos.estado, consulta.estado) : undefined,
    consulta.canal ? eq(pedidos.canal, consulta.canal) : undefined,
    consulta.clienteId ? eq(pedidos.clienteId, consulta.clienteId) : undefined,
    consulta.q
      ? or(like(clientes.nombre, patronBusqueda(consulta.q)), idPorCodigo ? eq(pedidos.id, idPorCodigo) : undefined)
      : undefined,
    consulta.pago === 'sin_pago' ? eq(pedidos.pagado, 0) : undefined,
    consulta.pago === 'con_sena' ? and(gt(pedidos.pagado, 0), lt(pedidos.pagado, pedidos.total)) : undefined,
    consulta.pago === 'pagado' ? gte(pedidos.pagado, pedidos.total) : undefined,
    consulta.entregaDesde ? gte(pedidos.fechaEntrega, consulta.entregaDesde) : undefined,
    consulta.entregaHasta ? lte(pedidos.fechaEntrega, consulta.entregaHasta) : undefined,
  )

  const orden = consulta.orden === 'entrega'
    ? [sql`${pedidos.fechaEntrega} is null`, asc(pedidos.fechaEntrega), desc(pedidos.id)]
    : [desc(pedidos.creadoEn), desc(pedidos.id)]

  const [filas, [conteo]] = await Promise.all([
    db
      .select({
        id: pedidos.id,
        estado: pedidos.estado,
        canal: pedidos.canal,
        entrega: pedidos.entrega,
        fechaEntrega: pedidos.fechaEntrega,
        total: pedidos.total,
        pagado: pedidos.pagado,
        creadoEn: pedidos.creadoEn,
        cliente: { id: clientes.id, nombre: clientes.nombre, telefono: clientes.telefono },
      })
      .from(pedidos)
      .innerJoin(clientes, eq(clientes.id, pedidos.clienteId))
      .where(filtro)
      .orderBy(...orden)
      .limit(consulta.porPagina)
      .offset((consulta.pagina - 1) * consulta.porPagina),
    db.select({ total: count() }).from(pedidos).innerJoin(clientes, eq(clientes.id, pedidos.clienteId)).where(filtro),
  ])

  const items = filas.length
    ? await db
        .select({ pedidoId: itemsPedido.pedidoId, nombreProducto: itemsPedido.nombreProducto, cantidad: itemsPedido.cantidad })
        .from(itemsPedido)
        .where(inArray(itemsPedido.pedidoId, filas.map(fila => fila.id)))
    : []

  return {
    datos: filas.map(fila => serializarPedido({
      ...fila,
      items: items
        .filter(item => item.pedidoId === fila.id)
        .map(({ nombreProducto, cantidad }) => ({ nombreProducto, cantidad })),
    })),
    total: conteo?.total ?? 0,
    pagina: consulta.pagina,
    porPagina: consulta.porPagina,
  }
})
