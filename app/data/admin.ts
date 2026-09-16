// Datos de ejemplo para maquetar el panel. Se reemplazan cuando se conecte la base de datos.

export type OrderStatus = 'nuevo' | 'diseno' | 'aprobacion' | 'produccion' | 'listo' | 'entregado'
export type OrderChannel = 'whatsapp' | 'instagram' | 'web'
export type DeliveryMethod = 'retiro' | 'envio'

export const TODAY = '2026-09-16'

export const orderStatuses: { id: OrderStatus, label: string, dot: string, badge: string }[] = [
  { id: 'nuevo', label: 'Nuevo', dot: 'bg-ph-cyan', badge: 'bg-ph-cyan-soft text-sky-800' },
  { id: 'diseno', label: 'En diseño', dot: 'bg-ph-magenta', badge: 'bg-ph-magenta-soft text-pink-800' },
  { id: 'aprobacion', label: 'Esperando aprobación', dot: 'bg-ph-yellow', badge: 'bg-ph-yellow-soft text-amber-800' },
  { id: 'produccion', label: 'En producción', dot: 'bg-violet-500', badge: 'bg-violet-50 text-violet-800' },
  { id: 'listo', label: 'Listo', dot: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-800' },
  { id: 'entregado', label: 'Entregado', dot: 'bg-neutral-400', badge: 'bg-neutral-100 text-neutral-600' },
]

export const channelLabels: Record<OrderChannel, { label: string, icon: string }> = {
  whatsapp: { label: 'WhatsApp', icon: 'simple-icons:whatsapp' },
  instagram: { label: 'Instagram', icon: 'simple-icons:instagram' },
  web: { label: 'Sitio web', icon: 'lucide:globe' },
}

export interface Customer {
  id: string
  name: string
  phone: string
  instagram?: string
  email?: string
  orders: number
  totalSpent: number
  lastOrder: string
  tags: string[]
}

export interface OrderItem {
  product: string
  detail: string
  quantity: number
  unitPrice: number
}

export interface Order {
  id: string
  customerId: string
  items: OrderItem[]
  total: number
  paid: number
  status: OrderStatus
  channel: OrderChannel
  createdAt: string
  dueDate: string
  delivery: DeliveryMethod
  notes?: string
  files: number
}

export const customers: Customer[] = [
  { id: 'c1', name: 'Sofía Martínez', phone: '+54 9 11 5555-0101', instagram: 'sofi.martinez', orders: 4, totalSpent: 186000, lastOrder: '2026-09-15', tags: ['Frecuente'] },
  { id: 'c2', name: 'Colegio San Martín', phone: '+54 9 11 5555-0102', email: 'egresados@colegio.example', orders: 2, totalSpent: 642000, lastOrder: '2026-09-10', tags: ['Institución', 'Por cantidad'] },
  { id: 'c3', name: 'Lucas Fernández', phone: '+54 9 11 5555-0103', instagram: 'lucasfer', orders: 1, totalSpent: 19600, lastOrder: '2026-09-14', tags: [] },
  { id: 'c4', name: 'Café Almendra', phone: '+54 9 11 5555-0104', instagram: 'cafe.almendra', orders: 3, totalSpent: 312500, lastOrder: '2026-09-12', tags: ['Empresa', 'Frecuente'] },
  { id: 'c5', name: 'Valentina Ruiz', phone: '+54 9 11 5555-0105', instagram: 'valeruiz', orders: 2, totalSpent: 45000, lastOrder: '2026-09-16', tags: [] },
  { id: 'c6', name: 'Martín Gómez', phone: '+54 9 11 5555-0106', orders: 1, totalSpent: 32000, lastOrder: '2026-09-08', tags: [] },
  { id: 'c7', name: 'Estudio Norte', phone: '+54 9 11 5555-0107', email: 'hola@estudionorte.example', orders: 2, totalSpent: 95000, lastOrder: '2026-09-11', tags: ['Empresa'] },
  { id: 'c8', name: 'Camila López', phone: '+54 9 11 5555-0108', instagram: 'cami.lopez', orders: 5, totalSpent: 128400, lastOrder: '2026-09-13', tags: ['Frecuente'] },
]

export const orders: Order[] = [
  {
    id: 'PH-1048', customerId: 'c5', status: 'nuevo', channel: 'instagram', createdAt: '2026-09-16', dueDate: '2026-09-23', delivery: 'retiro', files: 1,
    items: [{ product: 'Taza de cerámica sublimada', detail: 'Mágica · foto de cumpleaños', quantity: 2, unitPrice: 9000 }],
    total: 18000, paid: 0, notes: 'Quiere la frase “Feliz cumple, ma” en letra cursiva.',
  },
  {
    id: 'PH-1047', customerId: 'c1', status: 'nuevo', channel: 'whatsapp', createdAt: '2026-09-15', dueDate: '2026-09-25', delivery: 'envio', files: 2,
    items: [
      { product: 'Agenda personalizada', detail: 'Interior docente · tapa con nombre', quantity: 1, unitPrice: 18500 },
      { product: 'Stickers personalizados', detail: 'Vinilo · 2 planchas', quantity: 2, unitPrice: 5000 },
    ],
    total: 28500, paid: 0,
  },
  {
    id: 'PH-1046', customerId: 'c2', status: 'diseno', channel: 'whatsapp', createdAt: '2026-09-10', dueDate: '2026-10-05', delivery: 'retiro', files: 3,
    items: [{ product: 'Remera sublimada', detail: 'Frente y espalda · talles varios', quantity: 40, unitPrice: 15000 }],
    total: 540000, paid: 270000, notes: 'Lista de nombres y talles en el Excel adjunto.',
  },
  {
    id: 'PH-1045', customerId: 'c3', status: 'aprobacion', channel: 'web', createdAt: '2026-09-14', dueDate: '2026-09-19', delivery: 'retiro', files: 1,
    items: [{ product: 'Mate grabado a láser', detail: 'Dos caras · nombre + escudo', quantity: 1, unitPrice: 11800 }],
    total: 11800, paid: 6000,
  },
  {
    id: 'PH-1044', customerId: 'c4', status: 'aprobacion', channel: 'instagram', createdAt: '2026-09-12', dueDate: '2026-09-22', delivery: 'envio', files: 1,
    items: [{ product: 'Stickers personalizados', detail: 'Vinilo · logo para packaging', quantity: 20, unitPrice: 5000 }],
    total: 90000, paid: 45000,
  },
  {
    id: 'PH-1043', customerId: 'c8', status: 'produccion', channel: 'whatsapp', createdAt: '2026-09-11', dueDate: '2026-09-17', delivery: 'retiro', files: 1,
    items: [{ product: 'Llaveros de MDF', detail: 'Pintados · souvenir bautismo', quantity: 30, unitPrice: 2100 }],
    total: 56700, paid: 28000,
  },
  {
    id: 'PH-1042', customerId: 'c7', status: 'produccion', channel: 'web', createdAt: '2026-09-11', dueDate: '2026-09-16', delivery: 'envio', files: 2,
    items: [{ product: 'Taza de cerámica sublimada', detail: 'Interior de color · logo', quantity: 12, unitPrice: 7700 }],
    total: 87780, paid: 40000,
  },
  {
    id: 'PH-1041', customerId: 'c6', status: 'produccion', channel: 'whatsapp', createdAt: '2026-09-08', dueDate: '2026-09-15', delivery: 'retiro', files: 0,
    items: [{ product: 'Tabla de picar grabada', detail: 'Grande · “El asador”', quantity: 1, unitPrice: 21000 }],
    total: 21000, paid: 10000,
  },
  {
    id: 'PH-1040', customerId: 'c4', status: 'listo', channel: 'whatsapp', createdAt: '2026-09-05', dueDate: '2026-09-16', delivery: 'retiro', files: 1,
    items: [{ product: 'Taza de cerámica sublimada', detail: 'Blanca clásica · logo', quantity: 24, unitPrice: 6500 }],
    total: 140400, paid: 70000,
  },
  {
    id: 'PH-1039', customerId: 'c1', status: 'listo', channel: 'instagram', createdAt: '2026-09-04', dueDate: '2026-09-18', delivery: 'envio', files: 1,
    items: [{ product: 'Almohadón personalizado', detail: 'Con relleno · foto familiar', quantity: 1, unitPrice: 14500 }],
    total: 14500, paid: 14500,
  },
  {
    id: 'PH-1038', customerId: 'c8', status: 'entregado', channel: 'whatsapp', createdAt: '2026-09-01', dueDate: '2026-09-12', delivery: 'retiro', files: 1,
    items: [{ product: 'Invitaciones impresas', detail: 'Papel texturado · 15 años', quantity: 60, unitPrice: 1250 }],
    total: 67500, paid: 67500,
  },
  {
    id: 'PH-1037', customerId: 'c2', status: 'entregado', channel: 'whatsapp', createdAt: '2026-08-28', dueDate: '2026-09-10', delivery: 'retiro', files: 2,
    items: [{ product: 'Llaveros de MDF', detail: 'Natural · escudo del colegio', quantity: 60, unitPrice: 1500 }],
    total: 102000, paid: 102000,
  },
]

export const orderTimeline = [
  { date: '2026-09-14 18:32', title: 'Diseño enviado al cliente', text: 'Se envió la vista previa por WhatsApp.', icon: 'lucide:send' },
  { date: '2026-09-14 11:05', title: 'Seña registrada', text: 'Transferencia por $ 6.000.', icon: 'lucide:wallet' },
  { date: '2026-09-14 10:40', title: 'Pasó a “En diseño”', text: '', icon: 'lucide:pen-tool' },
  { date: '2026-09-14 09:12', title: 'Pedido creado', text: 'Desde el sitio web.', icon: 'lucide:plus' },
]

export function getCustomer(id: string) {
  return customers.find(customer => customer.id === id)!
}

export function getStatus(id: OrderStatus) {
  return orderStatuses.find(status => status.id === id)!
}
