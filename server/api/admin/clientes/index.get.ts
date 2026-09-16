import { and, count, desc, eq, like, or, sql } from 'drizzle-orm'
import { z } from 'zod'

const consultaSchema = paginacionSchema.extend({
  q: z.string().trim().max(100).optional(),
  etiqueta: z.string().trim().max(40).optional(),
})

export default defineEventHandler(async (event) => {
  const { q, etiqueta, pagina, porPagina } = await getValidatedQuery(event, consultaSchema.parse)
  const { clientes, pedidos } = tablas
  const db = useDb()

  const filtro = and(
    q
      ? or(
          like(clientes.nombre, patronBusqueda(q)),
          like(clientes.telefono, patronBusqueda(q)),
          like(clientes.email, patronBusqueda(q)),
          like(clientes.instagram, patronBusqueda(q.replace(/^@/, ''))),
        )
      : undefined,
    etiqueta ? sql`json_contains(${clientes.etiquetas}, json_quote(${etiqueta}))` : undefined,
  )

  const [datos, [conteo]] = await Promise.all([
    db
      .select({
        id: clientes.id,
        nombre: clientes.nombre,
        telefono: clientes.telefono,
        email: clientes.email,
        instagram: clientes.instagram,
        etiquetas: clientes.etiquetas,
        creadoEn: clientes.creadoEn,
        cantidadPedidos: sql<number>`count(${pedidos.id})`.mapWith(Number),
        totalComprado: sql<number>`coalesce(sum(case when ${pedidos.estado} <> 'cancelado' then ${pedidos.total} end), 0)`.mapWith(Number),
        ultimoPedido: sql<string | null>`max(${pedidos.creadoEn})`,
      })
      .from(clientes)
      .leftJoin(pedidos, eq(pedidos.clienteId, clientes.id))
      .where(filtro)
      .groupBy(clientes.id)
      .orderBy(desc(sql`coalesce(max(${pedidos.creadoEn}), ${clientes.creadoEn})`))
      .limit(porPagina)
      .offset((pagina - 1) * porPagina),
    db.select({ total: count() }).from(clientes).where(filtro),
  ])

  return { datos, total: conteo?.total ?? 0, pagina, porPagina }
})
