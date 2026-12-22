export function useWhatsapp() {
  const negocio = useNegocio()

  function whatsappLink(message = `¡Hola ${negocio.value.nombre}! 👋 Quiero hacer una consulta.`) {
    return `https://wa.me/${negocio.value.whatsapp}?text=${encodeURIComponent(message)}`
  }

  return { whatsappLink }
}
