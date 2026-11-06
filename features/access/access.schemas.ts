// Tipos y contratos del subsistema de control de acceso y despacho de rutas
export type RolUsuario = 'SUPERADMINISTRADOR' | 'ADMINISTRATIVO' | 'EDUCADOR' | 'ESTUDIANTE'

export const ROLES_VALIDOS: readonly RolUsuario[] = [
  'SUPERADMINISTRADOR',
  'ADMINISTRATIVO',
  'EDUCADOR',
  'ESTUDIANTE',
]

export function esRolUsuario(rol: unknown): rol is RolUsuario {
  return typeof rol === 'string' && ROLES_VALIDOS.includes(rol as RolUsuario)
}

// Representa la intención de acceso extraída de la petición web en el middleware
export interface AccessRequest {
  pathname: string
  isAuthenticated: boolean
  role?: string | null
}

// Instrucción de enrutamiento devuelta por la evaluación pura
export type AccessDecision =
  | { action: 'allow' }
  | { action: 'redirect'; destination: string }
  | { action: 'rewrite'; destination: string }

export type RouteType = 'public' | 'guest-only' | 'private'

export interface RoutePolicy {
  type: RouteType
  roles?: RolUsuario[]
  rewrites?: Partial<Record<RolUsuario, string>>
}

// Mapa declarativo unificado de políticas de enrutamiento
export const ROUTE_POLICIES: Record<string, RoutePolicy> = {
  '/': {
    type: 'public',
  },
  '/login': {
    type: 'guest-only',
  },
  '/panel': {
    type: 'private',
    rewrites: {
      SUPERADMINISTRADOR: '/panel-admin',
      ADMINISTRATIVO: '/panel-admin',
      EDUCADOR: '/panel-educador',
      ESTUDIANTE: '/panel-estudiante',
    },
  },
  '/panel/personal': {
    type: 'private',
    roles: ['SUPERADMINISTRADOR'],
    rewrites: {
      SUPERADMINISTRADOR: '/panel-admin/personal',
    },
  },
}
