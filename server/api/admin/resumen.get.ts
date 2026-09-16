import { and, asc, count, eq, gte, isNotNull, lt, lte, ne, notInArray, sql } from 'drizzle-orm'

export default defineEventHandler(async () => {
  const { pedidos, clientes } = tablas
  const db = useDb()

  const hoy = hoyISO()
  const diaSemana = (new Date(`${hoy}T00:00:00Z`).getUTCDay() + 6) % 7
  const inicioSemana = sumarDiasISO(hoy, -diaSemana)
  const finSemana = sumarDiasISO(inicioSemana, 6)
  // Argentina está en UTC-3 todo el año
  const inicioMes = new Date(`${hoy.slice(0, 8)}01T00:00:00-03:00`)

  const activo = notInArray(pedidos.estado, ['entregado', 'cancelado'])

  const [porEstado, [activos], [semana], [paraHoy], [atrasados], [mes], proximas] = await Promise.all([
    db.select({ estado: pedidos.estado, total: count() }).from(pedidos).groupBy(pedidos.estado),
    db.select({
      total: count(),
      saldo: sql<string>`coalesce(sum(${pedidos.total} - ${pedidos.pagado}), 0)`.mapWith(Number),
    }).from(pedidos).where(activo),
    db.select({ total: count() }).from(pedidos).where(and(activo, gte(pedidos.fechaEntrega, inicioSemana), lte(pedidos.fechaEntrega, finSemana))),
    db.select({ total: count() }).from(pedidos).where(and(activo, eq(pedidos.fechaEntrega, hoy))),
    db.select({ total: count() }).from(pedidos).where(and(activo, lt(pedidos.fechaEntrega, hoy))),
    db.select({
      total: count(),
      ventas: sql<string>`coalesce(sum(${pedidos.total}), 0)`.mapWith(Number),
    }).from(pedidos).where(and(ne(pedidos.estado, 'cancelado'), gte(pedidos.creadoEn, inicioMes))),
    db.select({
      id: pedidos.id,
      estado: pedidos.estado,
      fechaEntrega: pedidos.fechaEntrega,
      total: pedidos.total,
      pagado: pedidos.pagado,
      cliente: { id: clientes.id, nombre: clientes.nombre },
    })
      .from(pedidos)
      .innerJoin(clientes, eq(clientes.id, pedidos.clienteId))
      .where(and(activo, isNotNull(pedidos.fechaEntrega)))
      .orderBy(asc(pedidos.fechaEntrega))
      .limit(5),
  ])

  return {
    hoy,
    pedidosPorEstado: Object.fromEntries(porEstado.map(fila => [fila.estado, fila.total])),
    pedidosActivos: activos?.total ?? 0,
    saldoPorCobrar: activos?.saldo ?? 0,
    entregasSemana: semana?.total ?? 0,
    entregasHoy: paraHoy?.total ?? 0,
    atrasados: atrasados?.total ?? 0,
    ventasMes: mes?.ventas ?? 0,
    pedidosMes: mes?.total ?? 0,
    proximasEntregas: proximas.map(serializarPedido),
  }
})
