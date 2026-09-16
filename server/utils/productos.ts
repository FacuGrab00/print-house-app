export async function verificarSlugDisponible(db: Database, slug: string, exceptoId?: number) {
  const existente = await db.query.productos.findFirst({
    where: (productos, { eq }) => eq(productos.slug, slug),
    columns: { id: true },
  })
  if (existente && existente.id !== exceptoId) {
    throw createError({ statusCode: 409, statusMessage: 'Ya existe un producto con ese slug' })
  }
}
