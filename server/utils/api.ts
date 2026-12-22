import type { H3Event } from 'h3'
import { z } from 'zod'

export type Database = ReturnType<typeof useDb>
export type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0]

export async function requireAdmin(event: H3Event) {
  const session = await requireUserSession(event)
  if (session.user.rol !== 'admin') {
    throw createError({ statusCode: 403, statusMessage: 'Solo un administrador puede hacer esto' })
  }
  return session
}

export function noEncontrado(entidad: string) {
  return createError({ statusCode: 404, statusMessage: `${entidad} no encontrado` })
}

export async function obtenerIdParam(event: H3Event) {
  const { id } = await getValidatedRouterParams(event, z.object({ id: z.coerce.number().int().positive() }).parse)
  return id
}

export const paginacionSchema = z.object({
  pagina: z.coerce.number().int().min(1).default(1),
  porPagina: z.coerce.number().int().min(1).max(100).default(25),
})

// Escapa comodines para búsquedas con LIKE
export function patronBusqueda(texto: string) {
  return `%${texto.replace(/[\\%_]/g, caracter => `\\${caracter}`)}%`
}
