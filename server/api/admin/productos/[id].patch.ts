import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = await obtenerIdParam(event)
  const datos = await readValidatedBody(event, productoEdicionSchema.parse)
  const db = useDb()

  const existe = await db.query.productos.findFirst({ where: eq(tablas.productos.id, id), columns: { id: true } })
  if (!existe) throw noEncontrado('Producto')
  if (datos.slug) await verificarSlugDisponible(db, datos.slug, id)

  await db.update(tablas.productos).set(datos).where(eq(tablas.productos.id, id))
  return db.query.productos.findFirst({ where: eq(tablas.productos.id, id) })
})
