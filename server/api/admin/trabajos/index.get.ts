import { asc } from 'drizzle-orm'

export default defineEventHandler(async () => {
  const { trabajos } = tablas
  return useDb().select().from(trabajos).orderBy(asc(trabajos.orden), asc(trabajos.id))
})
