import { eq } from 'drizzle-orm'

// Los pedidos conservan el nombre del producto aunque se elimine
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = await obtenerIdParam(event)
  const db = useDb()

  const existe = await db.query.productos.findFirst({ where: eq(tablas.productos.id, id), columns: { id: true } })
  if (!existe) throw noEncontrado('Producto')

  await db.delete(tablas.productos).where(eq(tablas.productos.id, id))
  setResponseStatus(event, 204)
  return null
})
