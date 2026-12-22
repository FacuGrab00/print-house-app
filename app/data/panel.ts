import type { CanalPedido, EstadoPedido, MedioPago, TipoEntrega } from '~~/server/database/schema'

// Cómo se muestran en el panel los valores que guarda la base.
// Los Record<> están tipados contra los enums del esquema: si se agrega un
// estado, un canal o un medio de pago, TypeScript avisa que falta acá.

export interface EstiloEstado {
  id: EstadoPedido
  label: string
  dot: string
  badge: string
}

// Los nombres salen de `etiquetasEstado` (compartido con la API); acá van los colores
const coloresEstado: Record<EstadoPedido, Omit<EstiloEstado, 'id' | 'label'>> = {
  nuevo: { dot: 'bg-ph-cyan', badge: 'bg-ph-cyan-soft text-sky-800' },
  diseno: { dot: 'bg-ph-magenta', badge: 'bg-ph-magenta-soft text-pink-800' },
  aprobacion: { dot: 'bg-ph-yellow', badge: 'bg-ph-yellow-soft text-amber-800' },
  produccion: { dot: 'bg-violet-500', badge: 'bg-violet-50 text-violet-800' },
  listo: { dot: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-800' },
  entregado: { dot: 'bg-neutral-400', badge: 'bg-neutral-100 text-neutral-600' },
  cancelado: { dot: 'bg-rose-400', badge: 'bg-rose-50 text-rose-700' },
}

// El orden es el del flujo de trabajo, que es como se ven las columnas del tablero
export const estadosPedido: EstiloEstado[] = (Object.keys(coloresEstado) as EstadoPedido[])
  .map(id => ({ id, label: etiquetasEstado[id], ...coloresEstado[id] }))

const porEstado = new Map(estadosPedido.map(estado => [estado.id, estado]))

export function estiloEstado(id: EstadoPedido) {
  return porEstado.get(id)!
}

/** Estados en los que el pedido sigue en curso; son las columnas "vivas" del tablero */
export const estadosActivos = estadosPedido
  .filter(estado => estado.id !== 'entregado' && estado.id !== 'cancelado')
  .map(estado => estado.id)

export const canalesPedido: Record<CanalPedido, { label: string, icon: string }> = {
  whatsapp: { label: 'WhatsApp', icon: 'simple-icons:whatsapp' },
  instagram: { label: 'Instagram', icon: 'simple-icons:instagram' },
  web: { label: 'Sitio web', icon: 'lucide:globe' },
  presencial: { label: 'En persona', icon: 'lucide:store' },
}

export const tiposEntrega: Record<TipoEntrega, { label: string, icon: string }> = {
  retiro: { label: 'Retiro en el local', icon: 'lucide:store' },
  envio: { label: 'Envío', icon: 'lucide:truck' },
}

export const mediosPago: Record<MedioPago, string> = {
  transferencia: 'Transferencia',
  efectivo: 'Efectivo',
  mercadopago: 'Mercado Pago',
  otro: 'Otro',
}
