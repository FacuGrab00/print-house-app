import type { ColorMarca } from './marca.ts'

/** Escala de descuento por cantidad: desde N unidades, tanto por ciento de descuento */
export interface EscalaDescuento {
  desde: number
  porcentaje: number
}

/** Un paso del “cómo pedir” de la portada */
export interface PasoPedido {
  titulo: string
  texto: string
  icono: string
  color: ColorMarca
}

/** Textos de la portada que se editan desde el panel */
export interface TextosHome {
  heroTitulo: string
  /** Palabra del título que va resaltada con el subrayado amarillo */
  heroDestacado: string
  heroTexto: string
  pasosTitulo: string
  pasosTexto: string
  cantidadTitulo: string
  cantidadTexto: string
  cierreTitulo: string
  cierreTexto: string
}

export const TEXTOS_HOME_POR_DEFECTO: TextosHome = {
  heroTitulo: 'Personalizamos todo lo que',
  heroDestacado: 'imaginás',
  heroTexto: 'Papelería creativa, grabados láser, sublimación y diseño gráfico. Creamos piezas únicas para regalar, para tu marca o para tu evento.',
  pasosTitulo: 'Cómo pedir tu producto',
  pasosTexto: 'Sin vueltas: nos contás tu idea y nosotros nos encargamos del resto.',
  cantidadTitulo: 'Souvenirs y merchandising con tu marca',
  cantidadTexto: 'Kits corporativos, regalos para eventos, egresados y cumpleaños. Pedidos por cantidad con descuento.',
  cierreTitulo: '¿Tenés una idea? La hacemos realidad.',
  cierreTexto: 'Escribinos por WhatsApp con lo que tenés en mente y te pasamos el presupuesto.',
}

export const PASOS_POR_DEFECTO: PasoPedido[] = [
  { titulo: 'Elegí tu producto', texto: 'Recorré el catálogo y elegí lo que querés personalizar.', icono: 'lucide:search', color: 'cyan' },
  { titulo: 'Personalizalo', texto: 'Contanos qué querés: texto, colores, logo o foto, y la cantidad.', icono: 'lucide:wand-sparkles', color: 'magenta' },
  { titulo: 'Aprobás el diseño', texto: 'Te mandamos una vista previa para que la revises antes de producir.', icono: 'lucide:check', color: 'yellow' },
  { titulo: 'Lo hacemos realidad', texto: 'Producimos tu pedido y coordinamos la entrega con vos.', icono: 'lucide:package', color: 'ink' },
]

/**
 * Valores con los que arranca el negocio si todavía no se configuró nada.
 * Los usa el seeder para crear la fila inicial y el servidor como respaldo
 * si la tabla está vacía, para que el sitio nunca quede sin datos.
 */
export const CONFIGURACION_POR_DEFECTO = {
  nombre: 'PrintHouse',
  tagline: 'Impresiones & Sublimaciones',
  descripcion: 'Creamos, diseñamos y personalizamos. Papelería creativa, grabados láser, sublimación y diseño gráfico. Todo lo que imaginás, hecho a tu medida.',
  // Código de país + área, sin + ni espacios
  whatsapp: '5490000000000',
  instagram: 'printhouse.impresiones',
  email: '',
  horario: 'Lunes a viernes de 9 a 18 hs',
  ubicacion: '',
  senaSugerida: 50,
  aliasPago: '',
  descuentosCantidad: [
    { desde: 10, porcentaje: 5 },
    { desde: 20, porcentaje: 10 },
    { desde: 50, porcentaje: 15 },
  ] as EscalaDescuento[],
  textosHome: TEXTOS_HOME_POR_DEFECTO,
  pasos: PASOS_POR_DEFECTO,
}

/**
 * Porcentaje de descuento que corresponde a una cantidad.
 * Gana la escala más alta que la cantidad alcance.
 */
export function descuentoPorCantidad(escalas: EscalaDescuento[], cantidad: number) {
  return escalas
    .filter(escala => cantidad >= escala.desde)
    .reduce((mayor, escala) => Math.max(mayor, escala.porcentaje), 0)
}

/** Escalas ordenadas de mayor a menor, como se muestran al cliente */
export function escalasOrdenadas(escalas: EscalaDescuento[]) {
  return [...escalas].sort((a, b) => b.desde - a.desde)
}
