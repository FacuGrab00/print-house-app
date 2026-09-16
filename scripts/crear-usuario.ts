// Crea un usuario del panel, o le cambia la contraseña si el email ya existe.
// Con --solo-google no pide contraseña: el usuario entra solo con su cuenta de Google.
// Uso: yarn usuario:crear --email hola@printhouse.com --nombre "Nombre" [--rol admin|equipo] [--solo-google]
import { parseArgs } from 'node:util'
import { Hash } from '@adonisjs/hash'
import { Scrypt } from '@adonisjs/hash/drivers/scrypt'
import { drizzle } from 'drizzle-orm/mysql2'
import mysql from 'mysql2/promise'
import { usuarios } from '../server/database/schema.ts'

const USO = 'Uso: yarn usuario:crear --email hola@printhouse.com --nombre "Nombre" [--rol admin|equipo] [--solo-google]'

try {
  process.loadEnvFile()
}
catch {
  // Sin archivo .env: se usan las variables de entorno del sistema
}

const { values: argumentos } = parseArgs({
  options: {
    'email': { type: 'string' },
    'nombre': { type: 'string' },
    'rol': { type: 'string', default: 'admin' },
    'solo-google': { type: 'boolean', default: false },
  },
})

const email = argumentos.email?.trim().toLowerCase()
const nombre = argumentos.nombre?.trim()
const rol = argumentos.rol === 'equipo' ? 'equipo' : 'admin'

if (!email || !nombre) {
  console.error(USO)
  process.exit(1)
}

if (!process.env.NUXT_DATABASE_URL) {
  console.error('Falta la variable de entorno NUXT_DATABASE_URL')
  process.exit(1)
}

const CTRL_C = String.fromCharCode(3)
const BORRAR = String.fromCharCode(127)
const ENTER = [String.fromCharCode(13), String.fromCharCode(10)]

function preguntarOculto(pregunta: string) {
  return new Promise<string>((resolve) => {
    const { stdin, stdout } = process
    stdout.write(pregunta)

    // Sin terminal interactiva se lee la primera línea de la entrada estándar
    if (!stdin.isTTY) {
      let datos = ''
      stdin.setEncoding('utf8')
      stdin.on('data', fragmento => (datos += fragmento))
      stdin.on('end', () => {
        stdout.write('\n')
        resolve(datos.split(/\r?\n/)[0] ?? '')
      })
      return
    }

    let valor = ''
    stdin.setRawMode(true)
    stdin.resume()
    stdin.setEncoding('utf8')
    const alEscribir = (tecla: string) => {
      if (tecla === CTRL_C) process.exit(130)
      if (ENTER.includes(tecla)) {
        stdin.setRawMode(false)
        stdin.pause()
        stdin.off('data', alEscribir)
        stdout.write('\n')
        resolve(valor)
        return
      }
      valor = tecla === BORRAR ? valor.slice(0, -1) : valor + tecla
    }
    stdin.on('data', alEscribir)
  })
}

let claveHash: string | undefined
if (!argumentos['solo-google']) {
  const clave = await preguntarOculto('Contraseña (mínimo 10 caracteres): ')
  if (clave.length < 10) {
    console.error('La contraseña tiene que tener al menos 10 caracteres.')
    process.exit(1)
  }
  // Mismo algoritmo y parámetros por defecto que usa nuxt-auth-utils (scrypt)
  claveHash = await new Hash(new Scrypt({})).make(clave)
}

const pool = mysql.createPool({ uri: process.env.NUXT_DATABASE_URL, charset: 'utf8mb4' })
const db = drizzle(pool)

try {
  await db.insert(usuarios)
    .values({ email, nombre, rol, claveHash })
    // Con --solo-google se mantiene la contraseña que ya tuviera
    .onDuplicateKeyUpdate({ set: { nombre, rol, activo: true, ...(claveHash ? { claveHash } : {}) } })
  console.log(`✔ Usuario ${email} listo (${rol}${claveHash ? '' : ', solo Google'}).`)
}
finally {
  await pool.end()
}
