// Siembra la base con datos para probar el panel.
//
// Uso:
//   yarn db:sembrar                 configuración + productos + clientes y pedidos de ejemplo
//   yarn db:sembrar --reset         borra antes los clientes y pedidos, y los vuelve a crear
//   yarn db:sembrar --sin-pedidos   solo configuración, productos y clientes
//   yarn db:sembrar --solo-catalogo solo configuración y productos (sin datos de ejemplo)
//
// Es seguro repetirlo: la configuración solo se crea si falta, los productos se
// actualizan por slug y los clientes y pedidos no se duplican salvo con --reset.
import { parseArgs } from 'node:util'
import { eq, sql } from 'drizzle-orm'
import { CONFIGURACION_POR_DEFECTO } from '../shared/utils/configuracion.ts'
import { CATEGORIAS_POR_DEFECTO, TRABAJOS_POR_DEFECTO } from '../shared/utils/catalogo.ts'
import { formatearMonto } from '../shared/utils/formato.ts'
import { etiquetasEstado } from '../shared/utils/estados.ts'
import { products as catalogo } from '../app/data/catalog.ts'
import { clientesDemo, pedidosDemo, type PedidoDemo } from './lib/datos-demo.ts'
import { conectar, type Db, enDias, hace, tablas } from './lib/db.ts'

const { values: opciones } = parseArgs({
  options: {
    'reset': { type: 'boolean', default: false },
    'sin-pedidos': { type: 'boolean', default: false },
    'solo-catalogo': { type: 'boolean', default: false },
  },
})

const ID_CONFIGURACION = 1

const { db, cerrar } = conectar()

try {
  await sembrarConfiguracion(db)
  const categorias = await sembrarCategorias(db)
  await sembrarTrabajos(db)
  await sembrarProductos(db, categorias)

  if (opciones['solo-catalogo']) {
    console.log('\n✔ Listo (solo catálogo).')
  }
  else {
    if (opciones.reset) await limpiarDatosDemo(db)

    const clientes = await sembrarClientes(db)
    if (!opciones['sin-pedidos']) await sembrarPedidos(db, clientes)

    console.log('\n✔ Listo. Entrá al panel en /admin para ver los datos.')
  }
}
finally {
  await cerrar()
}

// ---------------------------------------------------------------------------

async function sembrarConfiguracion(db: Db) {
  const existe = await db.query.configuracion.findFirst({
    where: eq(tablas.configuracion.id, ID_CONFIGURACION),
    columns: { id: true },
  })

  if (existe) {
    console.log('· Configuración: ya estaba cargada, no se toca')
    return
  }

  await db.insert(tablas.configuracion).values({ id: ID_CONFIGURACION, ...CONFIGURACION_POR_DEFECTO })
  console.log('· Configuración: creada con los valores por defecto')
}

async function sembrarCategorias(db: Db) {
  const existentes = await db.select({ id: tablas.categorias.id, slug: tablas.categorias.slug }).from(tablas.categorias)

  if (existentes.length) {
    console.log(`· Categorías: ya hay ${existentes.length}, no se tocan`)
    return new Map(existentes.map(categoria => [categoria.slug, categoria.id]))
  }

  await db.insert(tablas.categorias).values(
    CATEGORIAS_POR_DEFECTO.map((categoria, indice) => ({ ...categoria, orden: indice + 1 })),
  )
  const creadas = await db.select({ id: tablas.categorias.id, slug: tablas.categorias.slug }).from(tablas.categorias)
  console.log(`· Categorías: ${creadas.length} creadas`)
  return new Map(creadas.map(categoria => [categoria.slug, categoria.id]))
}

async function sembrarTrabajos(db: Db) {
  const [{ total } = { total: 0 }] = await db
    .select({ total: sql<number>`count(*)`.mapWith(Number) })
    .from(tablas.trabajos)

  if (total) {
    console.log(`· Trabajos: ya hay ${total}, no se tocan`)
    return
  }

  await db.insert(tablas.trabajos).values(
    TRABAJOS_POR_DEFECTO.map((trabajo, indice) => ({ ...trabajo, orden: indice + 1 })),
  )
  console.log(`· Trabajos: ${TRABAJOS_POR_DEFECTO.length} creados`)
}

async function sembrarProductos(db: Db, categorias: Map<string, number>) {
  const filas = catalogo.flatMap((producto) => {
    const categoriaId = categorias.get(producto.category)
    if (!categoriaId) {
      console.warn(`  ⚠ Se saltea "${producto.name}": no existe la categoría "${producto.category}"`)
      return []
    }
    return [{
      slug: producto.slug,
      nombre: producto.name,
      categoriaId,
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
    }]
  })

  if (!filas.length) {
    console.log('· Productos: no hay nada para cargar')
    return
  }

  await db.insert(tablas.productos).values(filas).onDuplicateKeyUpdate({
    set: {
      nombre: sql`values(${tablas.productos.nombre})`,
      descripcion: sql`values(${tablas.productos.descripcion})`,
      icono: sql`values(${tablas.productos.icono})`,
      imagenUrl: sql`values(${tablas.productos.imagenUrl})`,
      precio: sql`values(${tablas.productos.precio})`,
      cantidadMinima: sql`values(${tablas.productos.cantidadMinima})`,
      opciones: sql`values(${tablas.productos.opciones})`,
      permiteTexto: sql`values(${tablas.productos.permiteTexto})`,
      permiteArchivo: sql`values(${tablas.productos.permiteArchivo})`,
      destacado: sql`values(${tablas.productos.destacado})`,
    },
  })
  console.log(`· Productos: ${filas.length} cargados o actualizados`)
}

async function limpiarDatosDemo(db: Db) {
  // Los ítems, pagos y eventos se borran solos por las claves foráneas
  await db.delete(tablas.pedidos)
  await db.delete(tablas.clientes)
  console.log('· Reset: clientes y pedidos borrados')
}

async function sembrarClientes(db: Db) {
  const existentes = await db.select({ id: tablas.clientes.id, nombre: tablas.clientes.nombre }).from(tablas.clientes)

  if (existentes.length) {
    console.log(`· Clientes: ya hay ${existentes.length}, no se agregan (usá --reset para rehacerlos)`)
    return new Map(existentes.map(cliente => [cliente.nombre, cliente.id]))
  }

  await db.insert(tablas.clientes).values(clientesDemo)
  const creados = await db.select({ id: tablas.clientes.id, nombre: tablas.clientes.nombre }).from(tablas.clientes)
  console.log(`· Clientes: ${creados.length} creados`)
  return new Map(creados.map(cliente => [cliente.nombre, cliente.id]))
}

async function sembrarPedidos(db: Db, clientes: Map<string, number>) {
  const [{ total } = { total: 0 }] = await db
    .select({ total: sql<number>`count(*)`.mapWith(Number) })
    .from(tablas.pedidos)

  if (total) {
    console.log(`· Pedidos: ya hay ${total}, no se agregan (usá --reset para rehacerlos)`)
    return
  }

  // El autor de los eventos: el primer usuario del panel, si existe
  const autor = await db.query.usuarios.findFirst({ columns: { id: true } })
  const productos = await db
    .select({ id: tablas.productos.id, slug: tablas.productos.slug, precio: tablas.productos.precio })
    .from(tablas.productos)
  const porSlug = new Map(productos.map(producto => [producto.slug, producto]))

  let creados = 0
  for (const pedido of pedidosDemo) {
    const clienteId = clientes.get(pedido.cliente)
    if (!clienteId) {
      console.warn(`  ⚠ Se saltea un pedido: no existe el cliente "${pedido.cliente}"`)
      continue
    }
    await crearPedido(db, pedido, clienteId, porSlug, autor?.id ?? null)
    creados++
  }

  console.log(`· Pedidos: ${creados} creados con sus ítems, pagos e historial`)
}

async function crearPedido(
  db: Db,
  demo: PedidoDemo,
  clienteId: number,
  porSlug: Map<string, { id: number, slug: string, precio: number }>,
  autorId: number | null,
) {
  const items = demo.items.map((item) => {
    const producto = porSlug.get(item.slug)
    const precioUnitario = item.precioUnitario ?? producto?.precio ?? 0
    return {
      productoId: producto?.id ?? null,
      nombreProducto: producto ? nombreDeCatalogo(item.slug) : item.slug,
      detalle: item.detalle,
      cantidad: item.cantidad,
      precioUnitario,
      subtotal: item.cantidad * precioUnitario,
    }
  })

  const subtotal = items.reduce((suma, item) => suma + item.subtotal, 0)
  const descuento = Math.min(demo.descuento ?? 0, subtotal)
  const total = subtotal - descuento
  const pagos = demo.pagos ?? []
  const pagado = pagos.reduce((suma, pago) => suma + pago.monto, 0)
  const creadoEn = hace(demo.creadoHace)

  await db.transaction(async (tx) => {
    const [creado] = await tx.insert(tablas.pedidos).values({
      clienteId,
      estado: demo.estado,
      canal: demo.canal,
      entrega: demo.entrega,
      fechaEntrega: demo.entregaEnDias === null ? null : enDias(demo.entregaEnDias),
      notas: demo.notas ?? null,
      notasInternas: demo.notasInternas ?? null,
      subtotal,
      descuento,
      total,
      pagado,
      creadoPor: autorId,
      creadoEn,
    }).$returningId()

    const pedidoId = creado!.id

    await tx.insert(tablas.itemsPedido).values(items.map(item => ({ ...item, pedidoId })))

    const eventos: { tipo: 'creado' | 'estado' | 'pago', mensaje: string, creadoEn: Date }[] = [
      { tipo: 'creado', mensaje: 'Pedido creado', creadoEn },
    ]

    for (const pago of pagos) {
      const pagadoEn = hace(pago.hace)
      await tx.insert(tablas.pagos).values({
        pedidoId,
        monto: pago.monto,
        medio: pago.medio,
        nota: pago.nota ?? null,
        pagadoEn,
        creadoPor: autorId,
      })
      eventos.push({ tipo: 'pago', mensaje: `Pago registrado por ${formatearMonto(pago.monto)} (${pago.medio})`, creadoEn: pagadoEn })
    }

    if (demo.estado !== 'nuevo') {
      eventos.push({
        tipo: 'estado',
        mensaje: `Pasó a “${etiquetasEstado[demo.estado]}”`,
        creadoEn: hace(Math.max(0, demo.creadoHace - 1)),
      })
    }

    await tx.insert(tablas.eventosPedido).values(eventos.map(evento => ({ ...evento, pedidoId, creadoPor: autorId })))
  })
}

function nombreDeCatalogo(slug: string) {
  return catalogo.find(producto => producto.slug === slug)?.name ?? slug
}
