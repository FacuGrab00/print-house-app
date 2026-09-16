export default defineEventHandler(async (event) => {
  const id = await obtenerPedidoIdParam(event)
  return obtenerDetallePedido(useDb(), id)
})
