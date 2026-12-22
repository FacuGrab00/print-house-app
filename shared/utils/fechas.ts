// Argentina no cambia de huso horario, pero el servidor puede estar en otro.
// Todas las fechas del panel se calculan acá para que servidor y navegador coincidan.
const ZONA_HORARIA = 'America/Argentina/Buenos_Aires'

const formatoISO = new Intl.DateTimeFormat('en-CA', { timeZone: ZONA_HORARIA })

/** Fecha de hoy (AAAA-MM-DD) en horario de Argentina */
export function hoyISO(fecha = new Date()) {
  return formatoISO.format(fecha)
}

export function sumarDiasISO(fechaISO: string, dias: number) {
  const fecha = new Date(`${fechaISO}T00:00:00Z`)
  fecha.setUTCDate(fecha.getUTCDate() + dias)
  return fecha.toISOString().slice(0, 10)
}

/** Lunes de la semana a la que pertenece la fecha */
export function inicioSemanaISO(fechaISO: string) {
  const diaSemana = (new Date(`${fechaISO}T00:00:00Z`).getUTCDay() + 6) % 7
  return sumarDiasISO(fechaISO, -diaSemana)
}

/** Primer día del mes, en formato AAAA-MM-DD */
export function inicioMesISO(fechaISO: string) {
  return `${fechaISO.slice(0, 8)}01`
}

/** Corre el mes de una fecha AAAA-MM-DD, quedando siempre en el día 1 */
export function sumarMesesISO(fechaISO: string, meses: number) {
  const [anio, mes] = fechaISO.split('-').map(Number)
  const fecha = new Date(Date.UTC(anio!, mes! - 1 + meses, 1))
  return fecha.toISOString().slice(0, 10)
}

/** Días enteros entre dos fechas AAAA-MM-DD (b - a) */
export function diasEntreISO(a: string, b: string) {
  const unDia = 24 * 60 * 60 * 1000
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / unDia)
}
