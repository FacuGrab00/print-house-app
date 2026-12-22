export async function verificarSlugCategoria(db: Database, slug: string, exceptoId?: number) {
  const existente = await db.query.categorias.findFirst({
    where: (categorias, { eq }) => eq(categorias.slug, slug),
    columns: { id: true },
  })
  if (existente && existente.id !== exceptoId) {
    throw createError({ statusCode: 409, statusMessage: 'Ya existe una categoría con ese slug' })
  }
}
