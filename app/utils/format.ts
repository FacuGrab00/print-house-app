export function formatPrice(value: number) {
  return formatearMonto(value)
}

export function normalizeText(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

// Las fechas se formatean en UTC para que servidor y navegador muestren lo mismo
const dateFormatter = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const longDateFormatter = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })

export function formatDate(value: string, long = false) {
  const date = new Date(`${value.slice(0, 10)}T00:00:00Z`)
  return (long ? longDateFormatter : dateFormatter).format(date)
}

// Los horarios sí se muestran en hora de Argentina, no en UTC
const dateTimeFormatter = new Intl.DateTimeFormat('es-AR', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'America/Argentina/Buenos_Aires',
})

export function formatDateTime(value: string) {
  return dateTimeFormatter.format(new Date(value))
}

export function initials(name: string) {
  return name.split(' ').slice(0, 2).map(part => part[0]).join('').toUpperCase()
}
