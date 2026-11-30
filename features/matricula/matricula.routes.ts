import { RoutePolicy } from '@/features/access/access.schemas'

export const routes: Record<string, RoutePolicy> = {
  '/matricula': {
    type: 'public',
  },
  '/privacidad': {
    type: 'public',
  },
}
