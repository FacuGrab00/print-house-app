import { defineConfig } from 'drizzle-kit'

try {
  process.loadEnvFile()
}
catch {
  // Sin archivo .env: se usan las variables de entorno del sistema
}

export default defineConfig({
  dialect: 'mysql',
  schema: './server/database/schema.ts',
  out: './server/database/migrations',
  dbCredentials: {
    url: process.env.NUXT_DATABASE_URL!,
  },
})
