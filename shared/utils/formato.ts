const formatoMoneda = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })

/** Monto en pesos, sin centavos: $ 12.500 */
export function formatearMonto(monto: number) {
  return formatoMoneda.format(monto)
}
