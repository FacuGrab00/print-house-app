import { eq } from 'drizzle-orm'
import { z } from 'zod'

const bodySchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).max(200),
})

// Hash de relleno para que un email inexistente tarde lo mismo que una contraseña incorrecta
let hashRelleno: Promise<string> | undefined

export default defineEventHandler(async (event) => {
  const { email, password } = await readValidatedBody(event, bodySchema.parse)

  const claveIntentos = `${getRequestIP(event, { xForwardedFor: true }) ?? 'desconocida'}:${email}`
  assertLoginAllowed(claveIntentos)

  const db = useDb()
  const usuario = await db.query.usuarios.findFirst({ where: eq(tablas.usuarios.email, email) })

  let claveCorrecta = false
  if (usuario?.claveHash) {
    claveCorrecta = await verifyPassword(usuario.claveHash, password)
  }
  else {
    hashRelleno ??= hashPassword('clave-de-relleno')
    await verifyPassword(await hashRelleno, password)
  }

  if (!usuario || !claveCorrecta || !usuario.activo) {
    registerFailedLogin(claveIntentos)
    throw createError({ statusCode: 401, statusMessage: 'Email o contraseña incorrectos' })
  }

  clearLoginAttempts(claveIntentos)

  await db.update(tablas.usuarios)
    .set({
      ultimoIngreso: new Date(),
      ...(passwordNeedsReHash(usuario.claveHash!) ? { claveHash: await hashPassword(password) } : {}),
    })
    .where(eq(tablas.usuarios.id, usuario.id))

  await iniciarSesion(event, usuario)

  return { ok: true }
})
