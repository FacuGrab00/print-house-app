import type { UserSession } from '#auth-utils'

type UsuarioPanel = UserSession['user']

/** Usuario que se muestra en el panel cuando está en modo prototipo */
const USUARIO_DEMO = {
  nombre: 'Usuario demo',
  email: 'demo@printhouse.com',
  rol: 'admin',
} as UsuarioPanel

/**
 * Usuario del panel: el de la sesión o, en modo prototipo, uno de demostración
 * para poder navegar las pantallas sin login.
 */
export function useUsuarioPanel() {
  const { user } = useUserSession()
  const { modoPrototipo } = useRuntimeConfig().public

  return computed<UsuarioPanel | null>(() => modoPrototipo ? USUARIO_DEMO : user.value)
}
