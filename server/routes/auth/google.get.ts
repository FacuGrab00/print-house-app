import { eq, or } from 'drizzle-orm'

const COOKIE_DESTINO = 'admin_login_redirect'

function volverAlLogin(event: Parameters<typeof sendRedirect>[0], error: string) {
  deleteCookie(event, COOKIE_DESTINO)
  return sendRedirect(event, `/admin/login?error=${error}`)
}

const googleHandler = defineOAuthGoogleEventHandler({
  async onSuccess(event, { user: cuentaGoogle }) {
    if (!cuentaGoogle.email || !cuentaGoogle.email_verified) {
      return volverAlLogin(event, 'google_unverified')
    }

    const email = String(cuentaGoogle.email).toLowerCase()
    const googleId = String(cuentaGoogle.sub)
    const db = useDb()

    // Solo pueden entrar usuarios dados de alta en el panel
    const usuario = await db.query.usuarios.findFirst({
      where: or(eq(tablas.usuarios.googleId, googleId), eq(tablas.usuarios.email, email)),
    })

    // Un email ya vinculado a otra cuenta de Google no se puede reutilizar
    if (!usuario || !usuario.activo || (usuario.googleId && usuario.googleId !== googleId)) {
      return volverAlLogin(event, 'google_not_allowed')
    }

    const avatarUrl = typeof cuentaGoogle.picture === 'string' ? cuentaGoogle.picture.slice(0, 512) : usuario.avatarUrl
    await db.update(tablas.usuarios)
      .set({ googleId, avatarUrl, ultimoIngreso: new Date() })
      .where(eq(tablas.usuarios.id, usuario.id))

    await iniciarSesion(event, { ...usuario, googleId, avatarUrl })

    const destino = safeAdminRedirect(getCookie(event, COOKIE_DESTINO))
    deleteCookie(event, COOKIE_DESTINO)
    return sendRedirect(event, destino)
  },

  onError(event, error) {
    console.error('Error en el login con Google:', error.message)
    return volverAlLogin(event, 'google_error')
  },
})

export default defineEventHandler(async (event) => {
  const query = getQuery(event)

  // El usuario canceló en la pantalla de Google
  if (query.error) {
    return volverAlLogin(event, 'google_cancelled')
  }

  // Recordar a qué página del panel volver después de pasar por Google
  if (!query.code && typeof query.redirect === 'string') {
    setCookie(event, COOKIE_DESTINO, safeAdminRedirect(query.redirect), {
      httpOnly: true,
      sameSite: 'lax',
      secure: !import.meta.dev,
      maxAge: 60 * 10,
      path: '/',
    })
  }

  try {
    return await googleHandler(event)
  }
  catch (error) {
    console.error('Error en el login con Google:', error)
    return volverAlLogin(event, 'google_error')
  }
})
