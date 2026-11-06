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

// 2. Rutas solo para invitados: si el usuario ya está autenticado, se le redirige a la raíz
export const GUEST_ONLY_ROUTES = ['/login']

// 3. Mapeo declarativo de reescrituras internas por ruta y rol
export const ROUTE_REWRITES: Record<string, Partial<Record<RolUsuario, string>>> = {
  '/panel': {
    SUPERADMINISTRADOR: '/panel-admin',
    ADMINISTRATIVO: '/panel-admin',
    EDUCADOR: '/panel-educador',
    ESTUDIANTE: '/panel-estudiante',
  },
  '/panel/personal': {
    SUPERADMINISTRADOR: '/panel-admin/personal',
  },
}

// 4. Mapeo declarativo de roles autorizados por ruta protegida
export const ROUTE_PERMISSIONS: Record<string, RolUsuario[]> = {
  '/panel/personal': ['SUPERADMINISTRADOR'],
}
