import { AccessRequest, AccessDecision } from './access.schemas'

export const accessService = {
  evaluateRequest(req: AccessRequest): AccessDecision {
    if (req.pathname === '/login' && req.isAuthenticated) {
      return { action: 'redirect', destination: '/' }
    }

    return { action: 'allow' }
  },
}
