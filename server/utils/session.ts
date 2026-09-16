import type { H3Event } from 'h3'
import type { Usuario } from '../database/schema'

export async function iniciarSesion(event: H3Event, usuario: Usuario) {
  await replaceUserSession(event, {
    user: {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
      avatarUrl: usuario.avatarUrl,
    },
    ingresoEn: new Date().toISOString(),
  })
}
