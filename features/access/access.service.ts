import { DomainError } from '@/lib/errors'
import {
  AccessRequest,
  AccessDecision,
  ROUTE_POLICIES,
  esRolUsuario,
  RolUsuario,
  UsuarioConMetadata,
} from './access.schemas'

// Servicio puro de evaluación de acceso: cero dependencias de Next.js y Supabase
export const accessService = {
  evaluateRequest(req: AccessRequest): AccessDecision {
    const policy = ROUTE_POLICIES[req.pathname]

    // 1. Rutas públicas universales: siempre permitidas para todos
    if (policy?.type === 'public') {
      return { action: 'allow' }
    }

    // 2. Rutas solo para invitados (ej: /login): permitidas exclusivamente a no autenticados
    if (policy?.type === 'guest-only' && !req.isAuthenticated) {
      return { action: 'allow' }
    }

    // 3. Rutas privadas: denegar por defecto (Default Deny) si no está autenticado
    if (!req.isAuthenticated) {
      return { action: 'redirect', destination: '/login' }
    }

    // 4. Guardia único de Onboarding:
    // Si debe activar cuenta, solo puede acceder a /activar-cuenta
    if (req.primerIngreso === true) {
      return req.pathname === '/activar-cuenta'
        ? { action: 'allow' }
        : { action: 'redirect', destination: '/activar-cuenta' }
    }

    // Si ya completó su activación, no puede volver a /activar-cuenta
    if (req.pathname === '/activar-cuenta') {
      return { action: 'redirect', destination: '/' }
    }

    // Si es guest-only y ya tiene sesión activa (y no está en onboarding), redirigir a /
    if (policy?.type === 'guest-only') {
      return { action: 'redirect', destination: '/' }
    }

    const rolValido = esRolUsuario(req.role) ? req.role : null

    // 4. Verificar permisos específicos por rol en rutas restringidas
    if (policy?.roles && (!rolValido || !policy.roles.includes(rolValido))) {
      return { action: 'redirect', destination: '/panel' }
    }

    // 5. Reescritura declarativa según la ruta y el rol
    const rewriteDestination = rolValido ? policy?.rewrites?.[rolValido] : undefined
    if (rewriteDestination) {
      return { action: 'rewrite', destination: rewriteDestination }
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
