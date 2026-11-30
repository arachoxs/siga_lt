import { RoutePolicy } from '@/features/access/access.schemas'

export const routes: Record<string, RoutePolicy> = {
  '/panel/grupos': {
    type: 'private',
    roles: ['ADMINISTRATIVO', 'SUPERADMINISTRADOR'],
    rewrites: {
      ADMINISTRATIVO: '/panel-admin/grupos',
      SUPERADMINISTRADOR: '/panel-admin/grupos',
    },
  },
}
