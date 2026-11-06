import { RoutePolicy } from '@/features/access/access.schemas'

export const routes: Record<string, RoutePolicy> = {
  '/panel/personal': {
    type: 'private',
    roles: ['SUPERADMINISTRADOR'],
    rewrites: {
      SUPERADMINISTRADOR: '/panel-admin/personal',
    },
  },
}
