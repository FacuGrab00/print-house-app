import { z } from 'zod'
import coleccionLucide from '@iconify-json/lucide/icons.json'

// El JSON de Lucide pesa medio mega, así que se queda en el servidor: se lee una
// sola vez al arrancar y al navegador solo viajan los nombres que coinciden.
const nombres = Object.keys((coleccionLucide as { icons: Record<string, unknown> }).icons)

// Lo que más se usa en este panel, para mostrar algo útil antes de buscar
const SUGERIDOS = [
  'package', 'tag', 'gift', 'coffee', 'cup-soda', 'shirt', 'sofa', 'mouse',
  'utensils', 'key-round', 'frame', 'notebook', 'notebook-pen', 'sticker',
  'mail-open', 'pen-tool', 'palette', 'layers', 'image', 'camera', 'printer',
  'scissors', 'flame', 'sparkles', 'wand-sparkles', 'star', 'heart', 'cake',
  'party-popper', 'graduation-cap', 'briefcase', 'store', 'truck', 'search',
  'check', 'clock', 'calendar', 'wallet', 'percent', 'users',
].filter(nombre => nombres.includes(nombre))

const consultaSchema = z.object({
  q: z.string().trim().max(50).optional(),
  limite: z.coerce.number().int().min(1).max(200).default(60),
})

export default defineEventHandler(async (event) => {
  const { q, limite } = await getValidatedQuery(event, consultaSchema.parse)

  if (!q) {
    return { iconos: SUGERIDOS.map(nombre => `lucide:${nombre}`), total: SUGERIDOS.length, sugeridos: true }
  }

  const busqueda = q.toLowerCase().replace(/^lucide:/, '')
  const coincidencias = nombres.filter(nombre => nombre.includes(busqueda))

  // Primero los que empiezan con lo buscado: suelen ser lo que uno quiere
  coincidencias.sort((a, b) => {
    const pesoA = a.startsWith(busqueda) ? 0 : 1
    const pesoB = b.startsWith(busqueda) ? 0 : 1
    return pesoA - pesoB || a.length - b.length || a.localeCompare(b)
  })

  return {
    iconos: coincidencias.slice(0, limite).map(nombre => `lucide:${nombre}`),
    total: coincidencias.length,
    sugeridos: false,
  }
})
