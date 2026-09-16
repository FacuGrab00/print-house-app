// Solo permite volver a rutas internas del panel, para evitar redirecciones a otros sitios
export function safeAdminRedirect(value: unknown) {
  if (typeof value === 'string' && value.startsWith('/admin') && !value.startsWith('/admin/login')) {
    return value
  }
  return '/admin'
}
