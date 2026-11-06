import { RoutePolicy } from './access.schemas'

export const routes: Record<string, RoutePolicy> = {
  '/': {
    type: 'public',
  },
}
