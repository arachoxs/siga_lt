import { RoutePolicy } from '@/features/access/access.schemas'

export const routes: Record<string, RoutePolicy> = {
  '/panel/estudiantes': {
    type: 'private',
    roles: ['ADMINISTRATIVO', 'SUPERADMINISTRADOR'],
    rewrites: {
      ADMINISTRATIVO: '/panel-admin/estudiantes',
      SUPERADMINISTRADOR: '/panel-admin/estudiantes',
    },
  },
  '/panel/dashboards': {
    type: 'private',
    roles: ['ADMINISTRATIVO', 'SUPERADMINISTRADOR'],
    rewrites: {
      ADMINISTRATIVO: '/panel-admin/dashboards',
      SUPERADMINISTRADOR: '/panel-admin/dashboards',
    },
  },
}
