import { Constants, type Database } from '@/lib/supabase/database.types'

// Tipos y contratos del subsistema de control de acceso y despacho de rutas
export type RolUsuario = Database['public']['Enums']['rol_usuario']

export const ROLES_VALIDOS = Constants.public.Enums.rol_usuario

export function esRolUsuario(rol: unknown): rol is RolUsuario {
  return typeof rol === 'string' && (ROLES_VALIDOS as readonly string[]).includes(rol)
}

// Representa la intención de acceso extraída de la petición web en el middleware
export interface AccessRequest {
  pathname: string
  isAuthenticated: boolean
  role?: string | null
  primerIngreso?: boolean
}

// Representa el contrato mínimo de usuario con app_metadata de sesión
export interface UsuarioConMetadata {
  app_metadata?: {
    activo?: boolean
    [key: string]: unknown
  }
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

// Mapa declarativo unificado de políticas de enrutamiento (compilado automáticamente en lib/routes)
export { ROUTE_POLICIES } from '@/lib/routes/routes.generated'
