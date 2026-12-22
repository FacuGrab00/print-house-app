declare module '#app' {
  interface PageMeta {
    /** Título que muestra la barra superior del panel */
    title?: string
    /**
     * La pantalla ocupa exactamente el alto de la ventana y se desplaza por
     * dentro, en vez de estirar la página. Lo usa el tablero de pedidos.
     */
    altoCompleto?: boolean
  }
}

export {}
