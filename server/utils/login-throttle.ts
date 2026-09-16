// Límite de intentos fallidos de login, en memoria.
// Alcanza para un único servidor; si se escala a varias instancias, moverlo a la base o a Redis.
const MAX_ATTEMPTS = 5
const WINDOW_MS = 15 * 60 * 1000

const attempts = new Map<string, { count: number, resetAt: number }>()

export function assertLoginAllowed(key: string) {
  const entry = attempts.get(key)
  if (!entry) return
  if (entry.resetAt <= Date.now()) {
    attempts.delete(key)
    return
  }
  if (entry.count >= MAX_ATTEMPTS) {
    const minutes = Math.ceil((entry.resetAt - Date.now()) / 60000)
    throw createError({
      statusCode: 429,
      statusMessage: `Demasiados intentos. Probá de nuevo en ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}.`,
    })
  }
}

export function registerFailedLogin(key: string) {
  const entry = attempts.get(key)
  if (!entry || entry.resetAt <= Date.now()) {
    attempts.set(key, { count: 1, resetAt: Date.now() + WINDOW_MS })
    return
  }
  entry.count++
}

export function clearLoginAttempts(key: string) {
  attempts.delete(key)
}
