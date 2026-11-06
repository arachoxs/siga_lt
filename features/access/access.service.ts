import {
  AccessRequest,
  AccessDecision,
  PUBLIC_ROUTES,
  GUEST_ONLY_ROUTES,
  ROUTE_REWRITES,
  ROUTE_PERMISSIONS,
} from './access.schemas'

// Servicio puro de evaluación de acceso: cero dependencias de Next.js y Supabase
export const accessService = {
  evaluateRequest(req: AccessRequest): AccessDecision {
    // 1. Rutas públicas universales: siempre permitidas para todos
    if (PUBLIC_ROUTES.includes(req.pathname)) {
      return { action: 'allow' }
    }

    // 2. Rutas solo para invitados: si ya hay sesión, enviar a página principal
    if (GUEST_ONLY_ROUTES.includes(req.pathname)) {
      return req.isAuthenticated
        ? { action: 'redirect', destination: '/' }
        : { action: 'allow' }
    }

    // 3. Rutas privadas: denegar por defecto (Default Deny) si no está autenticado
    if (!req.isAuthenticated) {
      return { action: 'redirect', destination: '/login' }
    }

    // 4. Verificar permisos específicos por rol en rutas restringidas
    const allowedRoles = ROUTE_PERMISSIONS[req.pathname]
    if (allowedRoles && (!req.role || !allowedRoles.includes(req.role))) {
      return { action: 'redirect', destination: '/panel' }
    }

    // 5. Reescritura declarativa según la ruta y el rol
    const rewriteDestination = req.role ? ROUTE_REWRITES[req.pathname]?.[req.role] : undefined
    if (rewriteDestination) {
      return { action: 'rewrite', destination: rewriteDestination }
    }

    return { action: 'allow' }
  },
}
