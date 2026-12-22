import { z } from 'zod'
import {
  canalesPedido,
  estadosPedido,
  mediosPago,
  tiposEntrega,
} from '../database/schema'
import { coloresMarca } from '../../shared/utils/marca'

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
  categoriaId: z.number().int().positive(),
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

export const escalaDescuentoSchema = z.object({
  desde: z.number().int().min(1).max(100_000),
  porcentaje: z.number().int().min(0).max(90),
})

const camposConfiguracion = z.object({
  nombre: z.string().trim().min(1).max(120),
  tagline: z.string().trim().max(160),
  descripcion: z.string().trim().min(1).max(5000),
  // Solo dígitos: código de país + área + número, como lo pide wa.me
  whatsapp: z.string().trim().regex(/^\d{8,20}$/, 'Solo números, con código de país y sin espacios'),
  instagram: z.string().trim().max(60).transform(valor => valor.replace(/^@/, '')),
  email: z.string().trim().toLowerCase().pipe(z.union([z.literal(''), z.email().max(191)])),
  horario: z.string().trim().max(120),
  ubicacion: z.string().trim().max(160),
  senaSugerida: z.number().int().min(0).max(100),
  aliasPago: z.string().trim().max(120),
  textosHome: z.object({
    heroTitulo: z.string().trim().min(1).max(120),
    heroDestacado: z.string().trim().max(40),
    heroTexto: z.string().trim().max(400),
    pasosTitulo: z.string().trim().max(120),
    pasosTexto: z.string().trim().max(300),
    cantidadTitulo: z.string().trim().max(120),
    cantidadTexto: z.string().trim().max(400),
    cierreTitulo: z.string().trim().max(120),
    cierreTexto: z.string().trim().max(400),
  }),
  pasos: z.array(z.object({
    titulo: z.string().trim().min(1).max(80),
    texto: z.string().trim().max(300),
    icono: z.string().trim().min(1).max(60),
    color: z.enum(coloresMarca),
  })).max(8),
  descuentosCantidad: z.array(escalaDescuentoSchema).max(10)
    // Una sola escala por cantidad, y siempre de menor a mayor
    .refine(
      escalas => new Set(escalas.map(escala => escala.desde)).size === escalas.length,
      'No puede haber dos escalas que arranquen en la misma cantidad',
    )
    .transform(escalas => [...escalas].sort((a, b) => a.desde - b.desde)),
})

export const configuracionEdicionSchema = conCambios(camposConfiguracion.partial())

const camposCategoria = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Solo letras minúsculas, números y guiones').max(60),
  nombre: z.string().trim().min(1).max(80),
  descripcion: z.string().trim().max(300),
  destacados: z.array(z.string().trim().min(1).max(40)).max(6),
  icono: z.string().trim().min(1).max(60),
  color: z.enum(coloresMarca),
  orden: z.number().int().min(0).max(1000),
  activo: z.boolean(),
})

export const categoriaSchema = camposCategoria.extend({
  descripcion: camposCategoria.shape.descripcion.default(''),
  destacados: camposCategoria.shape.destacados.default([]),
  icono: camposCategoria.shape.icono.default('lucide:package'),
  color: camposCategoria.shape.color.default('cyan'),
  orden: camposCategoria.shape.orden.default(0),
  activo: camposCategoria.shape.activo.default(true),
})
export const categoriaEdicionSchema = conCambios(camposCategoria.partial())

const camposTrabajo = z.object({
  titulo: z.string().trim().min(1).max(160),
  etiqueta: z.string().trim().max(60),
  icono: z.string().trim().min(1).max(60),
  color: z.enum(coloresMarca),
  imagenUrl: textoOpcional(512),
  orden: z.number().int().min(0).max(1000),
  activo: z.boolean(),
})

export const trabajoSchema = camposTrabajo.extend({
  etiqueta: camposTrabajo.shape.etiqueta.default(''),
  icono: camposTrabajo.shape.icono.default('lucide:image'),
  color: camposTrabajo.shape.color.default('cyan'),
  orden: camposTrabajo.shape.orden.default(0),
  activo: camposTrabajo.shape.activo.default(true),
})
export const trabajoEdicionSchema = conCambios(camposTrabajo.partial())
