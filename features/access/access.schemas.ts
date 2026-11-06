// Tipos y contratos del subsistema de control de acceso y despacho de rutas
export type RolUsuario = 'SUPERADMINISTRADOR' | 'ADMINISTRATIVO' | 'EDUCADOR' | 'ESTUDIANTE'

// Representa la intención de acceso extraída de la petición web en el middleware
export interface AccessRequest {
  pathname: string
  isAuthenticated: boolean
  role?: RolUsuario | null
}

// Instrucción de enrutamiento devuelta por la evaluación pura
export type AccessDecision =
  | { action: 'allow' }
  | { action: 'redirect'; destination: string }
  | { action: 'rewrite'; destination: string }

// 1. Rutas públicas universales: accesibles por cualquiera (anónimo o con sesión) sin redirigir
export const PUBLIC_ROUTES = ['/']

// 2. Rutas solo para invitados: si el usuario ya está autenticado, se le redirige
export const GUEST_ONLY_ROUTES = ['/login']
