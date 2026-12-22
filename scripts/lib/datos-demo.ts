// Datos de ejemplo para probar el panel.
// Las fechas son relativas a hoy, así el tablero y el calendario siempre se ven
// con pedidos atrasados, entregas del día y trabajos futuros.
import type { CanalPedido, EstadoPedido, MedioPago, TipoEntrega } from '../../server/database/schema.ts'

export interface ClienteDemo {
  nombre: string
  telefono: string | null
  email: string | null
  instagram: string | null
  notas: string | null
  etiquetas: string[]
}

export interface ItemDemo {
  /** Slug del producto en el catálogo; si no está, se carga como producto suelto */
  slug: string
  detalle: string
  cantidad: number
  /** Si no se indica, se usa el precio de lista del producto */
  precioUnitario?: number
}

export interface PedidoDemo {
  cliente: string
  estado: EstadoPedido
  canal: CanalPedido
  entrega: TipoEntrega
  /** Días desde hoy hasta la entrega: negativo = atrasado, 0 = entrega hoy */
  entregaEnDias: number | null
  /** Hace cuántos días se cargó el pedido */
  creadoHace: number
  notas?: string
  notasInternas?: string
  descuento?: number
  items: ItemDemo[]
  pagos?: { monto: number, medio: MedioPago, nota?: string, hace: number }[]
}

export const clientesDemo: ClienteDemo[] = [
  { nombre: 'Sofía Martínez', telefono: '+5491155550101', email: null, instagram: 'sofi.martinez', notas: null, etiquetas: ['Frecuente'] },
  { nombre: 'Colegio San Martín', telefono: '+5491155550102', email: 'egresados@colegio.example', instagram: null, notas: 'Pedidos grandes, facturan a 30 días.', etiquetas: ['Institución', 'Por cantidad'] },
  { nombre: 'Lucas Fernández', telefono: '+5491155550103', email: null, instagram: 'lucasfer', notas: null, etiquetas: [] },
  { nombre: 'Café Almendra', telefono: '+5491155550104', email: null, instagram: 'cafe.almendra', notas: 'Siempre el mismo logo, está en la carpeta compartida.', etiquetas: ['Empresa', 'Frecuente'] },
  { nombre: 'Valentina Ruiz', telefono: '+5491155550105', email: null, instagram: 'valeruiz', notas: null, etiquetas: [] },
  { nombre: 'Martín Gómez', telefono: '+5491155550106', email: null, instagram: null, notas: null, etiquetas: [] },
  { nombre: 'Estudio Norte', telefono: '+5491155550107', email: 'hola@estudionorte.example', instagram: null, notas: null, etiquetas: ['Empresa'] },
  { nombre: 'Camila López', telefono: '+5491155550108', email: null, instagram: 'cami.lopez', notas: null, etiquetas: ['Frecuente'] },
  { nombre: 'Panadería Los Tilos', telefono: '+5491155550109', email: null, instagram: 'lostilos.pan', notas: null, etiquetas: ['Empresa'] },
]

export const pedidosDemo: PedidoDemo[] = [
  // Sin revisar
  {
    cliente: 'Valentina Ruiz',
    estado: 'nuevo',
    canal: 'instagram',
    entrega: 'retiro',
    entregaEnDias: 1,
    creadoHace: 0,
    notas: 'Quiere la frase “Feliz cumple, ma” en letra cursiva.',
    items: [{ slug: 'taza-ceramica-sublimada', detalle: 'Mágica · foto de cumpleaños', cantidad: 2, precioUnitario: 9000 }],
  },
  {
    cliente: 'Sofía Martínez',
    estado: 'nuevo',
    canal: 'whatsapp',
    entrega: 'envio',
    entregaEnDias: 3,
    creadoHace: 1,
    items: [
      { slug: 'agenda-personalizada', detalle: 'Interior docente · tapa con nombre', cantidad: 1, precioUnitario: 18500 },
      { slug: 'stickers-personalizados', detalle: 'Vinilo · 2 planchas', cantidad: 2, precioUnitario: 5000 },
    ],
  },
  // En curso
  {
    cliente: 'Colegio San Martín',
    estado: 'diseno',
    canal: 'whatsapp',
    entrega: 'retiro',
    entregaEnDias: 13,
    creadoHace: 6,
    notas: 'Lista de nombres y talles en el Excel que mandaron por mail.',
    notasInternas: 'Confirmar talles antes de cortar. Pidieron ver muestra.',
    descuento: 30000,
    items: [{ slug: 'remera-sublimada', detalle: 'Frente y espalda · talles varios', cantidad: 40, precioUnitario: 15000 }],
    pagos: [{ monto: 270000, medio: 'transferencia', nota: 'Seña', hace: 6 }],
  },
  {
    cliente: 'Lucas Fernández',
    estado: 'aprobacion',
    canal: 'web',
    entrega: 'retiro',
    entregaEnDias: -3,
    creadoHace: 2,
    notasInternas: 'Mandé la vista previa, no contesta desde el lunes.',
    items: [{ slug: 'mate-grabado', detalle: 'Dos caras · nombre + escudo', cantidad: 1, precioUnitario: 11800 }],
    pagos: [{ monto: 6000, medio: 'mercadopago', nota: 'Seña', hace: 2 }],
  },
  {
    cliente: 'Café Almendra',
    estado: 'aprobacion',
    canal: 'instagram',
    entrega: 'envio',
    entregaEnDias: 0,
    creadoHace: 4,
    items: [{ slug: 'stickers-personalizados', detalle: 'Vinilo · logo para packaging', cantidad: 20, precioUnitario: 5000 }],
    pagos: [{ monto: 45000, medio: 'transferencia', nota: 'Seña', hace: 4 }],
  },
  {
    cliente: 'Camila López',
    estado: 'produccion',
    canal: 'whatsapp',
    entrega: 'retiro',
    entregaEnDias: 2,
    creadoHace: 5,
    items: [{ slug: 'llaveros-mdf', detalle: 'Pintados · souvenir bautismo', cantidad: 30, precioUnitario: 2100 }],
    pagos: [{ monto: 28000, medio: 'efectivo', nota: 'Seña', hace: 5 }],
  },
  {
    cliente: 'Estudio Norte',
    estado: 'produccion',
    canal: 'web',
    entrega: 'envio',
    entregaEnDias: 0,
    creadoHace: 5,
    items: [{ slug: 'taza-ceramica-sublimada', detalle: 'Interior de color · logo', cantidad: 12, precioUnitario: 7700 }],
    pagos: [{ monto: 40000, medio: 'transferencia', nota: 'Seña', hace: 5 }],
  },
  {
    cliente: 'Martín Gómez',
    estado: 'produccion',
    canal: 'presencial',
    entrega: 'retiro',
    entregaEnDias: -2,
    creadoHace: 8,
    notasInternas: 'Se atrasó la madera. Avisado el cliente.',
    items: [{ slug: 'tabla-de-picar-grabada', detalle: 'Grande · “El asador”', cantidad: 1, precioUnitario: 21000 }],
    pagos: [{ monto: 10000, medio: 'efectivo', nota: 'Seña', hace: 8 }],
  },
  // Terminados
  {
    cliente: 'Café Almendra',
    estado: 'listo',
    canal: 'whatsapp',
    entrega: 'retiro',
    entregaEnDias: 1,
    creadoHace: 11,
    items: [{ slug: 'taza-ceramica-sublimada', detalle: 'Blanca clásica · logo', cantidad: 24, precioUnitario: 6500 }],
    pagos: [{ monto: 70000, medio: 'transferencia', nota: 'Seña', hace: 11 }],
  },
  {
    cliente: 'Sofía Martínez',
    estado: 'listo',
    canal: 'instagram',
    entrega: 'envio',
    entregaEnDias: 4,
    creadoHace: 12,
    items: [{ slug: 'almohadon-personalizado', detalle: 'Con relleno · foto familiar', cantidad: 1, precioUnitario: 14500 }],
    pagos: [{ monto: 14500, medio: 'mercadopago', nota: 'Pago total', hace: 12 }],
  },
  {
    cliente: 'Camila López',
    estado: 'entregado',
    canal: 'whatsapp',
    entrega: 'retiro',
    entregaEnDias: -6,
    creadoHace: 18,
    items: [{ slug: 'invitaciones-impresas', detalle: 'Papel texturado · 15 años', cantidad: 60, precioUnitario: 1250 }],
    pagos: [
      { monto: 30000, medio: 'transferencia', nota: 'Seña', hace: 18 },
      { monto: 37500, medio: 'efectivo', nota: 'Saldo al retirar', hace: 6 },
    ],
  },
  {
    cliente: 'Colegio San Martín',
    estado: 'entregado',
    canal: 'whatsapp',
    entrega: 'retiro',
    entregaEnDias: -8,
    creadoHace: 22,
    items: [{ slug: 'llaveros-mdf', detalle: 'Natural · escudo del colegio', cantidad: 60, precioUnitario: 1500 }],
    pagos: [
      { monto: 50000, medio: 'transferencia', nota: 'Seña', hace: 22 },
      { monto: 40000, medio: 'transferencia', nota: 'Saldo', hace: 8 },
    ],
  },
  {
    cliente: 'Panadería Los Tilos',
    estado: 'entregado',
    canal: 'presencial',
    entrega: 'retiro',
    entregaEnDias: -12,
    creadoHace: 25,
    items: [{ slug: 'stickers-personalizados', detalle: 'Etiquetas para bolsas de pan', cantidad: 40, precioUnitario: 3500 }],
    pagos: [{ monto: 140000, medio: 'efectivo', nota: 'Pago total', hace: 12 }],
  },
  // Cancelado
  {
    cliente: 'Lucas Fernández',
    estado: 'cancelado',
    canal: 'presencial',
    entrega: 'retiro',
    entregaEnDias: -4,
    creadoHace: 9,
    notas: 'El cliente se arrepintió antes de arrancar.',
    items: [{ slug: 'mousepad-sublimado', detalle: 'Rectangular', cantidad: 2, precioUnitario: 5500 }],
  },
]
