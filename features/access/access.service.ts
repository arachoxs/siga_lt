import { DomainError } from '@/lib/errors'
import {
  AccessRequest,
  AccessDecision,
  ROUTE_POLICIES,
  esRolUsuario,
  RolUsuario,
  UsuarioConMetadata,
} from './access.schemas'

// Destinos internos de reescritura: nunca deben ser accesibles directamente por URL
const INTERNAL_REWRITE_TARGETS = new Set(
  Object.values(ROUTE_POLICIES).flatMap((policy) => Object.values(policy.rewrites ?? {}))
)

// Servicio puro de evaluación de acceso: cero dependencias de Next.js y Supabase
export const accessService = {
  evaluateRequest(req: AccessRequest): AccessDecision {
    const policy = ROUTE_POLICIES[req.pathname]

    // 1. Rutas no registradas o destinos internos de reescritura
    if (!policy || INTERNAL_REWRITE_TARGETS.has(req.pathname)) {
      return { action: 'rewrite', destination: '/_not-found' }
    }

    // 2. Rutas públicas universales
    if (policy.type === 'public') {
      return { action: 'allow' }
    }

    // 3. Control de usuarios no autenticados
    if (!req.isAuthenticated) {
      return policy.type === 'guest-only'
        ? { action: 'allow' }
        : { action: 'redirect', destination: '/login' }
    }

    // 4. Guardia transversal de Onboarding (usuario autenticado)
    if (req.primerIngreso === true) {
      return req.pathname === '/activar-cuenta'
        ? { action: 'allow' }
        : { action: 'redirect', destination: '/activar-cuenta' }
    }

    if (req.pathname === '/activar-cuenta' || policy.type === 'guest-only') {
      return { action: 'redirect', destination: '/' }
    }

    // 5. Rutas privadas: verificación de roles y reescritura
    const rolValido = esRolUsuario(req.role) ? req.role : null

    if (policy.roles && (!rolValido || !policy.roles.includes(rolValido))) {
      return { action: 'redirect', destination: '/panel' }
    }

    if (policy.rewrites && rolValido) {
      const rewriteDestination = policy.rewrites[rolValido]
      return rewriteDestination
        ? { action: 'rewrite', destination: rewriteDestination }
        : { action: 'redirect', destination: '/panel' }
    }

    return { action: 'allow' }
  },

  esUsuarioActivo(user?: UsuarioConMetadata | null): boolean {
    return user?.app_metadata?.activo === true
  },

  verificarRol(
    rol: unknown,
    rolesPermitidos: RolUsuario[],
    mensaje = 'No tiene permisos para realizar esta acción.'
  ): void {
    if (!rol || !rolesPermitidos.includes(rol as RolUsuario)) {
      throw new DomainError(mensaje, 'FORBIDDEN')
    }
  },
}
