import { asc, eq } from 'drizzle-orm'

// Galería de trabajos de la portada
export default defineEventHandler(async () => {
  const { trabajos } = tablas
  return useDb()
    .select({
      id: trabajos.id,
      titulo: trabajos.titulo,
      etiqueta: trabajos.etiqueta,
      icono: trabajos.icono,
      color: trabajos.color,
      imagenUrl: trabajos.imagenUrl,
    })
    .from(trabajos)
    .where(eq(trabajos.activo, true))
    .orderBy(asc(trabajos.orden), asc(trabajos.id))
})
