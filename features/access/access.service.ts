import {
  AccessRequest,
  AccessDecision,
  PUBLIC_ROUTES,
  GUEST_ONLY_ROUTES,
  PANEL_REWRITES,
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

    // 4. Reescritura declarativa de /panel según el rol
    if (req.pathname === '/panel' && req.role && PANEL_REWRITES[req.role]) {
      return { action: 'rewrite', destination: PANEL_REWRITES[req.role] }
    }

    return { action: 'allow' }
  },
}
