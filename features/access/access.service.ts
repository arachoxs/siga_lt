import { AccessRequest, AccessDecision } from './access.schemas'

export const accessService = {
  evaluateRequest(_req: AccessRequest): AccessDecision {
    return { action: 'allow' }
  },
}
