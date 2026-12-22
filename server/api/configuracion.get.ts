// Datos del negocio que usa el sitio público: contacto y descuentos por cantidad.
// Lo interno (seña sugerida, alias de pago) sale solo por la API del panel.
export default defineEventHandler(async () => {
  const config = await obtenerConfiguracion()

  return {
    nombre: config.nombre,
    tagline: config.tagline,
    descripcion: config.descripcion,
    whatsapp: config.whatsapp,
    instagram: config.instagram,
    email: config.email,
    horario: config.horario,
    ubicacion: config.ubicacion,
    descuentosCantidad: config.descuentosCantidad,
    textosHome: config.textosHome,
    pasos: config.pasos,
  }
})
