import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const cambios = await readValidatedBody(event, configuracionEdicionSchema.parse)
  const db = useDb()

  const existe = await db.query.configuracion.findFirst({
    where: eq(tablas.configuracion.id, ID_CONFIGURACION),
    columns: { id: true },
  })

  // La primera vez se crea la fila completando con los valores por defecto
  if (existe) {
    await db.update(tablas.configuracion).set(cambios).where(eq(tablas.configuracion.id, ID_CONFIGURACION))
  }
  else {
    await db.insert(tablas.configuracion).values({
      id: ID_CONFIGURACION,
      ...CONFIGURACION_POR_DEFECTO,
      ...cambios,
    })
  }

  return obtenerConfiguracion(db)
})
