import { RoutePolicy } from '@/features/access/access.schemas'

export const routes: Record<string, RoutePolicy> = {
  '/panel/programas': {
    type: 'private',
    roles: ['ADMINISTRATIVO', 'SUPERADMINISTRADOR'],
    rewrites: {
      ADMINISTRATIVO: '/panel-admin/programas',
      SUPERADMINISTRADOR: '/panel-admin/programas',
    },
  },
}
