import { DomainError } from '@/lib/errors'
import {
  AccessRequest,
  AccessDecision,
  ROUTE_POLICIES,
  esRolUsuario,
  RolUsuario,
  UsuarioConMetadata,
} from './access.schemas'

export type { UsuarioConMetadata }

// Servicio puro de evaluación de acceso: cero dependencias de Next.js y Supabase
export const accessService = {
  evaluateRequest(req: AccessRequest): AccessDecision {
    const policy = ROUTE_POLICIES[req.pathname]

    // 1. Rutas públicas universales: siempre permitidas para todos
    if (policy?.type === 'public') {
      return { action: 'allow' }
    }

    // 2. Rutas solo para invitados: si ya hay sesión, enviar a página principal
    if (policy?.type === 'guest-only') {
      return req.isAuthenticated
        ? { action: 'redirect', destination: '/' }
        : { action: 'allow' }
    }

    // 3. Rutas privadas: denegar por defecto (Default Deny) si no está autenticado
    if (!req.isAuthenticated) {
      return { action: 'redirect', destination: '/login' }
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
