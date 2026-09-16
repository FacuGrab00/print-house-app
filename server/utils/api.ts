import type { H3Event } from 'h3'
import { z } from 'zod'

export type Database = ReturnType<typeof useDb>
export type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0]

const ZONA_HORARIA = 'America/Argentina/Buenos_Aires'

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

// Fecha de hoy (AAAA-MM-DD) en horario de Argentina
export function hoyISO(fecha = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: ZONA_HORARIA }).format(fecha)
}

export function sumarDiasISO(fechaISO: string, dias: number) {
  const fecha = new Date(`${fechaISO}T00:00:00Z`)
  fecha.setUTCDate(fecha.getUTCDate() + dias)
  return fecha.toISOString().slice(0, 10)
}

// Escapa comodines para búsquedas con LIKE
export function patronBusqueda(texto: string) {
  return `%${texto.replace(/[\\%_]/g, caracter => `\\${caracter}`)}%`
}

const formatoMoneda = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })

export function formatearMonto(monto: number) {
  return formatoMoneda.format(monto)
}
