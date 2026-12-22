import type { InternalApi } from 'nitropack/types'

// Los tipos del panel salen de lo que devuelve cada endpoint, así no hay
// interfaces duplicadas que se desincronicen con el servidor.
// Son los datos ya serializados: las fechas llegan como string.

export type Resumen = InternalApi['/api/admin/resumen']['get']

export type ListaPedidos = InternalApi['/api/admin/pedidos']['get']
export type PedidoLista = ListaPedidos['datos'][number]

export type PedidoDetalle = InternalApi['/api/admin/pedidos/:id']['get']
export type ItemPedido = PedidoDetalle['items'][number]
export type PagoPedido = PedidoDetalle['pagos'][number]
export type EventoPedido = PedidoDetalle['eventos'][number]

export type ListaClientes = InternalApi['/api/admin/clientes']['get']
export type ClienteLista = ListaClientes['datos'][number]
export type ClienteGuardado = InternalApi['/api/admin/clientes']['post']

export type ProductoAdmin = InternalApi['/api/admin/productos']['get'][number]
export type ProductoGuardado = InternalApi['/api/admin/productos']['post']

export type ConfiguracionPublica = InternalApi['/api/configuracion']['get']
export type CategoriaPublica = InternalApi['/api/categorias']['get'][number]
export type TrabajoPublico = InternalApi['/api/trabajos']['get'][number]

export type CategoriaAdmin = InternalApi['/api/admin/categorias']['get'][number]
export type CategoriaGuardada = InternalApi['/api/admin/categorias']['post']
export type TrabajoAdmin = InternalApi['/api/admin/trabajos']['get'][number]
export type TrabajoGuardado = InternalApi['/api/admin/trabajos']['post']
export type ConfiguracionAdmin = InternalApi['/api/admin/configuracion']['get']

export type ProductoPublico = InternalApi['/api/productos']['get'][number]
export type ProductoPublicoDetalle = InternalApi['/api/productos/:slug']['get']
