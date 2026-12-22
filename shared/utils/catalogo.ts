import type { ColorMarca } from './marca.ts'

/** Categoría del catálogo tal como arranca el sitio; después se edita desde el panel */
export interface CategoriaSemilla {
  slug: string
  nombre: string
  descripcion: string
  destacados: string[]
  icono: string
  color: ColorMarca
}

export const CATEGORIAS_POR_DEFECTO: CategoriaSemilla[] = [
  {
    slug: 'sublimacion',
    nombre: 'Sublimación',
    descripcion: 'Tazas, remeras, almohadones y más con tus fotos, frases o logo.',
    destacados: ['Tazas', 'Remeras', 'Almohadones'],
    icono: 'lucide:coffee',
    color: 'cyan',
  },
  {
    slug: 'laser',
    nombre: 'Grabado láser',
    descripcion: 'Grabados en madera, MDF y metal con terminación prolija y duradera.',
    destacados: ['Mates', 'Tablas', 'Llaveros'],
    icono: 'lucide:flame',
    color: 'magenta',
  },
  {
    slug: 'papeleria',
    nombre: 'Papelería creativa',
    descripcion: 'Agendas, stickers, etiquetas e invitaciones para cada ocasión.',
    destacados: ['Agendas', 'Stickers', 'Invitaciones'],
    icono: 'lucide:notebook-pen',
    color: 'yellow',
  },
  {
    slug: 'diseno',
    nombre: 'Diseño gráfico',
    descripcion: 'Logos, identidad visual y piezas para redes de tu marca.',
    destacados: ['Logos', 'Flyers', 'Redes'],
    icono: 'lucide:pen-tool',
    color: 'ink',
  },
]

/** Trabajos de ejemplo para la galería de la portada */
export const TRABAJOS_POR_DEFECTO = [
  { titulo: 'Tazas sublimadas para egresados', etiqueta: 'Sublimación', icono: 'lucide:coffee', color: 'cyan' as ColorMarca },
  { titulo: 'Mates grabados con nombre', etiqueta: 'Grabado láser', icono: 'lucide:cup-soda', color: 'magenta' as ColorMarca },
  { titulo: 'Agendas con tapa personalizada', etiqueta: 'Papelería', icono: 'lucide:notebook', color: 'yellow' as ColorMarca },
]
