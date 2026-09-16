import { relations } from 'drizzle-orm'
import {
  boolean,
  date,
  index,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from 'drizzle-orm/mysql-core'

// Los montos se guardan en pesos enteros (sin centavos)

export const roles = ['admin', 'equipo'] as const
export const categoriasProducto = ['sublimacion', 'laser', 'papeleria', 'diseno'] as const
export const estadosPedido = ['nuevo', 'diseno', 'aprobacion', 'produccion', 'listo', 'entregado', 'cancelado'] as const
export const canalesPedido = ['whatsapp', 'instagram', 'web', 'presencial'] as const
export const tiposEntrega = ['retiro', 'envio'] as const
export const mediosPago = ['transferencia', 'efectivo', 'mercadopago', 'otro'] as const
export const tiposEvento = ['creado', 'estado', 'pago', 'pago_eliminado', 'editado'] as const

export interface OpcionProducto {
  id: string
  etiqueta: string
  valores: { etiqueta: string, extra?: number }[]
}

const fechasRegistro = {
  creadoEn: timestamp('creado_en').notNull().defaultNow(),
  actualizadoEn: timestamp('actualizado_en').notNull().defaultNow().onUpdateNow(),
}

export const usuarios = mysqlTable('usuarios', {
  id: int('id').autoincrement().primaryKey(),
  nombre: varchar('nombre', { length: 120 }).notNull(),
  email: varchar('email', { length: 191 }).notNull().unique(),
  // Puede quedar vacía si el usuario solo entra con Google
  claveHash: varchar('clave_hash', { length: 255 }),
  googleId: varchar('google_id', { length: 64 }).unique(),
  avatarUrl: varchar('avatar_url', { length: 512 }),
  rol: mysqlEnum('rol', roles).notNull().default('equipo'),
  activo: boolean('activo').notNull().default(true),
  ultimoIngreso: timestamp('ultimo_ingreso'),
  ...fechasRegistro,
})

export const clientes = mysqlTable('clientes', {
  id: int('id').autoincrement().primaryKey(),
  nombre: varchar('nombre', { length: 160 }).notNull(),
  telefono: varchar('telefono', { length: 40 }),
  email: varchar('email', { length: 191 }),
  instagram: varchar('instagram', { length: 60 }),
  notas: text('notas'),
  etiquetas: json('etiquetas').$type<string[]>().notNull().default([]),
  ...fechasRegistro,
}, tabla => [
  index('clientes_nombre_idx').on(tabla.nombre),
  index('clientes_telefono_idx').on(tabla.telefono),
])

export const productos = mysqlTable('productos', {
  id: int('id').autoincrement().primaryKey(),
  slug: varchar('slug', { length: 160 }).notNull().unique(),
  nombre: varchar('nombre', { length: 160 }).notNull(),
  categoria: mysqlEnum('categoria', categoriasProducto).notNull(),
  descripcion: text('descripcion').notNull(),
  icono: varchar('icono', { length: 60 }).notNull().default('lucide:package'),
  imagenUrl: varchar('imagen_url', { length: 512 }),
  precio: int('precio').notNull(),
  cantidadMinima: int('cantidad_minima').notNull().default(1),
  opciones: json('opciones').$type<OpcionProducto[]>().notNull().default([]),
  permiteTexto: boolean('permite_texto').notNull().default(true),
  permiteArchivo: boolean('permite_archivo').notNull().default(true),
  destacado: boolean('destacado').notNull().default(false),
  activo: boolean('activo').notNull().default(true),
  ...fechasRegistro,
}, tabla => [
  index('productos_categoria_idx').on(tabla.categoria),
])

export const pedidos = mysqlTable('pedidos', {
  id: int('id').autoincrement().primaryKey(),
  clienteId: int('cliente_id').notNull().references(() => clientes.id, { onDelete: 'restrict' }),
  estado: mysqlEnum('estado', estadosPedido).notNull().default('nuevo'),
  canal: mysqlEnum('canal', canalesPedido).notNull().default('whatsapp'),
  entrega: mysqlEnum('entrega', tiposEntrega).notNull().default('retiro'),
  fechaEntrega: date('fecha_entrega', { mode: 'string' }),
  // Indicaciones del cliente / notas que solo ve el equipo
  notas: text('notas'),
  notasInternas: text('notas_internas'),
  subtotal: int('subtotal').notNull().default(0),
  descuento: int('descuento').notNull().default(0),
  total: int('total').notNull().default(0),
  pagado: int('pagado').notNull().default(0),
  creadoPor: int('creado_por').references(() => usuarios.id, { onDelete: 'set null' }),
  ...fechasRegistro,
}, tabla => [
  index('pedidos_estado_idx').on(tabla.estado),
  index('pedidos_fecha_entrega_idx').on(tabla.fechaEntrega),
  index('pedidos_cliente_idx').on(tabla.clienteId),
  index('pedidos_creado_en_idx').on(tabla.creadoEn),
])

export const itemsPedido = mysqlTable('items_pedido', {
  id: int('id').autoincrement().primaryKey(),
  pedidoId: int('pedido_id').notNull().references(() => pedidos.id, { onDelete: 'cascade' }),
  productoId: int('producto_id').references(() => productos.id, { onDelete: 'set null' }),
  // Se copia el nombre para que el pedido no cambie si después se edita el producto
  nombreProducto: varchar('nombre_producto', { length: 160 }).notNull(),
  detalle: varchar('detalle', { length: 500 }),
  cantidad: int('cantidad').notNull(),
  precioUnitario: int('precio_unitario').notNull(),
  subtotal: int('subtotal').notNull(),
}, tabla => [
  index('items_pedido_pedido_idx').on(tabla.pedidoId),
])

export const pagos = mysqlTable('pagos', {
  id: int('id').autoincrement().primaryKey(),
  pedidoId: int('pedido_id').notNull().references(() => pedidos.id, { onDelete: 'cascade' }),
  monto: int('monto').notNull(),
  medio: mysqlEnum('medio', mediosPago).notNull().default('transferencia'),
  nota: varchar('nota', { length: 255 }),
  pagadoEn: timestamp('pagado_en').notNull().defaultNow(),
  creadoPor: int('creado_por').references(() => usuarios.id, { onDelete: 'set null' }),
}, tabla => [
  index('pagos_pedido_idx').on(tabla.pedidoId),
])

export const eventosPedido = mysqlTable('eventos_pedido', {
  id: int('id').autoincrement().primaryKey(),
  pedidoId: int('pedido_id').notNull().references(() => pedidos.id, { onDelete: 'cascade' }),
  tipo: mysqlEnum('tipo', tiposEvento).notNull(),
  mensaje: varchar('mensaje', { length: 255 }).notNull(),
  creadoPor: int('creado_por').references(() => usuarios.id, { onDelete: 'set null' }),
  creadoEn: timestamp('creado_en').notNull().defaultNow(),
}, tabla => [
  index('eventos_pedido_pedido_idx').on(tabla.pedidoId),
])

export const clientesRelaciones = relations(clientes, ({ many }) => ({
  pedidos: many(pedidos),
}))

export const pedidosRelaciones = relations(pedidos, ({ one, many }) => ({
  cliente: one(clientes, { fields: [pedidos.clienteId], references: [clientes.id] }),
  usuario: one(usuarios, { fields: [pedidos.creadoPor], references: [usuarios.id] }),
  items: many(itemsPedido),
  pagos: many(pagos),
  eventos: many(eventosPedido),
}))

export const itemsPedidoRelaciones = relations(itemsPedido, ({ one }) => ({
  pedido: one(pedidos, { fields: [itemsPedido.pedidoId], references: [pedidos.id] }),
  producto: one(productos, { fields: [itemsPedido.productoId], references: [productos.id] }),
}))

export const pagosRelaciones = relations(pagos, ({ one }) => ({
  pedido: one(pedidos, { fields: [pagos.pedidoId], references: [pedidos.id] }),
  usuario: one(usuarios, { fields: [pagos.creadoPor], references: [usuarios.id] }),
}))

export const eventosPedidoRelaciones = relations(eventosPedido, ({ one }) => ({
  pedido: one(pedidos, { fields: [eventosPedido.pedidoId], references: [pedidos.id] }),
  usuario: one(usuarios, { fields: [eventosPedido.creadoPor], references: [usuarios.id] }),
}))

export type Usuario = typeof usuarios.$inferSelect
export type Rol = (typeof roles)[number]
export type Cliente = typeof clientes.$inferSelect
export type Producto = typeof productos.$inferSelect
export type Pedido = typeof pedidos.$inferSelect
export type EstadoPedido = (typeof estadosPedido)[number]
