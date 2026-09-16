import { z } from 'zod'
import {
  canalesPedido,
  categoriasProducto,
  estadosPedido,
  mediosPago,
  tiposEntrega,
} from '../database/schema'

const textoOpcional = (max: number) => z.string().trim().max(max).nullish().transform(valor => valor || null)
const monto = z.number().int().min(0).max(100_000_000)
const fecha = z.iso.date()

// Para ediciones parciales: exige al menos un campo
function conCambios<T extends z.ZodType<Record<string, unknown>>>(schema: T) {
  return schema.refine(datos => Object.values(datos).some(valor => valor !== undefined), {
    message: 'No hay cambios para guardar',
  })
}

const camposCliente = z.object({
  nombre: z.string().trim().min(1).max(160),
  telefono: textoOpcional(40),
  email: z.string().trim().toLowerCase()
    .pipe(z.union([z.literal(''), z.email().max(191)]))
    .nullish()
    .transform(valor => valor || null),
  instagram: textoOpcional(60).transform(valor => valor?.replace(/^@/, '') ?? null),
  notas: textoOpcional(5000),
  etiquetas: z.array(z.string().trim().min(1).max(40)).max(20),
})

export const clienteSchema = camposCliente.extend({ etiquetas: camposCliente.shape.etiquetas.default([]) })
export const clienteEdicionSchema = conCambios(camposCliente.partial())

export const opcionProductoSchema = z.object({
  id: z.string().trim().min(1).max(40),
  etiqueta: z.string().trim().min(1).max(60),
  valores: z.array(z.object({
    etiqueta: z.string().trim().min(1).max(80),
    extra: z.number().int().min(-10_000_000).max(10_000_000).optional(),
  })).min(1).max(30),
})

const camposProducto = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Solo letras minúsculas, números y guiones').max(160),
  nombre: z.string().trim().min(1).max(160),
  categoria: z.enum(categoriasProducto),
  descripcion: z.string().trim().min(1).max(5000),
  icono: z.string().trim().min(1).max(60),
  imagenUrl: textoOpcional(512),
  precio: monto,
  cantidadMinima: z.number().int().min(1).max(100_000),
  opciones: z.array(opcionProductoSchema).max(10),
  permiteTexto: z.boolean(),
  permiteArchivo: z.boolean(),
  destacado: z.boolean(),
  activo: z.boolean(),
})

export const productoSchema = camposProducto.extend({
  icono: camposProducto.shape.icono.default('lucide:package'),
  cantidadMinima: camposProducto.shape.cantidadMinima.default(1),
  opciones: camposProducto.shape.opciones.default([]),
  permiteTexto: camposProducto.shape.permiteTexto.default(true),
  permiteArchivo: camposProducto.shape.permiteArchivo.default(true),
  destacado: camposProducto.shape.destacado.default(false),
  activo: camposProducto.shape.activo.default(true),
})
export const productoEdicionSchema = conCambios(camposProducto.partial())

export const itemPedidoSchema = z.object({
  productoId: z.number().int().positive().nullish(),
  nombreProducto: z.string().trim().min(1).max(160).optional(),
  detalle: textoOpcional(500),
  cantidad: z.number().int().min(1).max(100_000),
  precioUnitario: monto,
})

export const pedidoSchema = z.object({
  clienteId: z.number().int().positive().optional(),
  // Para cargar un cliente nuevo junto con el pedido
  cliente: camposCliente.pick({ nombre: true, telefono: true, email: true, instagram: true }).optional(),
  estado: z.enum(estadosPedido).default('nuevo'),
  canal: z.enum(canalesPedido).default('whatsapp'),
  entrega: z.enum(tiposEntrega).default('retiro'),
  fechaEntrega: fecha.nullish(),
  notas: textoOpcional(5000),
  notasInternas: textoOpcional(5000),
  descuento: monto.default(0),
  items: z.array(itemPedidoSchema).min(1).max(50),
  // Seña recibida al crear el pedido
  sena: z.object({
    monto: monto.min(1),
    medio: z.enum(mediosPago).default('transferencia'),
  }).optional(),
}).refine(datos => Boolean(datos.clienteId) !== Boolean(datos.cliente), {
  message: 'Indicá un cliente existente (clienteId) o uno nuevo (cliente), no ambos',
  path: ['clienteId'],
})

export const pedidoEdicionSchema = conCambios(z.object({
  estado: z.enum(estadosPedido),
  canal: z.enum(canalesPedido),
  entrega: z.enum(tiposEntrega),
  fechaEntrega: fecha.nullable(),
  notas: textoOpcional(5000),
  notasInternas: textoOpcional(5000),
  descuento: monto,
  items: z.array(itemPedidoSchema).min(1).max(50),
}).partial())

export const pagoSchema = z.object({
  monto: monto.min(1),
  medio: z.enum(mediosPago).default('transferencia'),
  nota: textoOpcional(255),
  pagadoEn: z.iso.datetime({ offset: true }).optional(),
})
