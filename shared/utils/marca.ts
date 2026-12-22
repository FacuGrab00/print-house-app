/**
 * Colores de la marca. Son una lista cerrada porque cada uno tiene clases de
 * Tailwind escritas a mano (ver app/utils/brand.ts): Tailwind necesita ver las
 * clases completas en el código, así que no puede ser un color libre.
 */
export const coloresMarca = ['cyan', 'magenta', 'yellow', 'ink'] as const

export type ColorMarca = (typeof coloresMarca)[number]

export const etiquetasColorMarca: Record<ColorMarca, string> = {
  cyan: 'Cian',
  magenta: 'Magenta',
  yellow: 'Amarillo',
  ink: 'Negro',
}
