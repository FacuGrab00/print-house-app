import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const datos = await readValidatedBody(event, clienteSchema.parse)
  const db = useDb()

  const [creado] = await db.insert(tablas.clientes).values(datos).$returningId()

  setResponseStatus(event, 201)
  return db.query.clientes.findFirst({ where: eq(tablas.clientes.id, creado!.id) })
})
