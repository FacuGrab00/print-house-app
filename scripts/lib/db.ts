// Conexión a la base para los scripts de consola.
// Los scripts corren fuera de Nuxt, así que arman su propio pool en vez de usar useDb().
import { drizzle } from 'drizzle-orm/mysql2'
import mysql from 'mysql2/promise'
import * as schema from '../../server/database/schema.ts'

export { schema as tablas }

try {
  process.loadEnvFile()
}
catch {
  // Sin archivo .env se usan las variables de entorno del sistema
}

export function conectar() {
  const uri = process.env.NUXT_DATABASE_URL
  if (!uri) {
    console.error('Falta la variable de entorno NUXT_DATABASE_URL')
    process.exit(1)
  }

  const pool = mysql.createPool({ uri, charset: 'utf8mb4' })
  const db = drizzle(pool, { schema, mode: 'default' })
  return { db, cerrar: () => pool.end() }
}

export type Db = ReturnType<typeof conectar>['db']

/** Fecha AAAA-MM-DD desplazada en días respecto de hoy */
export function enDias(dias: number) {
  const fecha = new Date()
  fecha.setDate(fecha.getDate() + dias)
  return fecha.toISOString().slice(0, 10)
}

/** Momento exacto desplazado en días respecto de ahora */
export function hace(dias: number) {
  return new Date(Date.now() - dias * 24 * 60 * 60 * 1000)
}
