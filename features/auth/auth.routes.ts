import { RoutePolicy } from '@/features/access/access.schemas'

export const routes: Record<string, RoutePolicy> = {
  '/login': {
    type: 'guest-only',
  },
  '/auth/callback': {
    type: 'public',
  },
  '/activar-cuenta': {
    type: 'private',
  },
}
