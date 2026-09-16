import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const { slug } = await getValidatedRouterParams(event, z.object({ slug: z.string().max(160) }).parse)

  const producto = await useDb().query.productos.findFirst({
    where: and(eq(tablas.productos.slug, slug), eq(tablas.productos.activo, true)),
    columns: { id: false, activo: false, creadoEn: false, actualizadoEn: false },
  })
  if (!producto) throw noEncontrado('Producto')
  return producto
})
