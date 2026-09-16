import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = await obtenerIdParam(event)
  const producto = await useDb().query.productos.findFirst({ where: eq(tablas.productos.id, id) })
  if (!producto) throw noEncontrado('Producto')
  return producto
})
