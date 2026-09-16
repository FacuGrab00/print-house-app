import { drizzle, type MySql2Database } from 'drizzle-orm/mysql2'
import mysql from 'mysql2/promise'
import * as schema from '../database/schema'

export { schema as tablas }

let db: MySql2Database<typeof schema> | undefined

export function useDb() {
  if (!db) {
    const { databaseUrl } = useRuntimeConfig()
    if (!databaseUrl) {
      throw new Error('Falta la variable de entorno NUXT_DATABASE_URL')
    }
    const pool = mysql.createPool({ uri: databaseUrl, connectionLimit: 10, charset: 'utf8mb4' })
    db = drizzle(pool, { schema, mode: 'default' })
  }
  return db
}
