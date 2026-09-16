// Carga en la base los productos de app/data/catalog.ts. Si el slug ya existe, lo actualiza.
// Uso: yarn db:productos
import { sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/mysql2'
import mysql from 'mysql2/promise'
import { products as catalogo } from '../app/data/catalog.ts'
import { productos } from '../server/database/schema.ts'

try {
  process.loadEnvFile()
}
catch {
  // Sin archivo .env: se usan las variables de entorno del sistema
}

if (!process.env.NUXT_DATABASE_URL) {
  console.error('Falta la variable de entorno NUXT_DATABASE_URL')
  process.exit(1)
}

const filas = catalogo.map(producto => ({
  slug: producto.slug,
  nombre: producto.name,
  categoria: producto.category,
  descripcion: producto.description,
  icono: producto.icon,
  imagenUrl: producto.image ?? null,
  precio: producto.price,
  cantidadMinima: producto.minQty,
  opciones: producto.options.map(opcion => ({
    id: opcion.id,
    etiqueta: opcion.label,
    valores: opcion.choices.map(valor => ({ etiqueta: valor.label, extra: valor.extra })),
  })),
  permiteTexto: producto.allowsText,
  permiteArchivo: producto.allowsFile,
  destacado: Boolean(producto.bestseller),
}))

const pool = mysql.createPool({ uri: process.env.NUXT_DATABASE_URL, charset: 'utf8mb4' })
const db = drizzle(pool)

try {
  await db.insert(productos).values(filas).onDuplicateKeyUpdate({
    set: {
      nombre: sql`values(${productos.nombre})`,
      categoria: sql`values(${productos.categoria})`,
      descripcion: sql`values(${productos.descripcion})`,
      icono: sql`values(${productos.icono})`,
      imagenUrl: sql`values(${productos.imagenUrl})`,
      precio: sql`values(${productos.precio})`,
      cantidadMinima: sql`values(${productos.cantidadMinima})`,
      opciones: sql`values(${productos.opciones})`,
      permiteTexto: sql`values(${productos.permiteTexto})`,
      permiteArchivo: sql`values(${productos.permiteArchivo})`,
      destacado: sql`values(${productos.destacado})`,
    },
  })
  console.log(`✔ ${filas.length} productos cargados.`)
}
finally {
  await pool.end()
}
