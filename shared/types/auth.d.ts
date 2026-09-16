declare module '#auth-utils' {
  interface User {
    id: number
    nombre: string
    email: string
    rol: 'admin' | 'equipo'
    avatarUrl: string | null
  }

  interface UserSession {
    ingresoEn: string
  }
}

export {}
