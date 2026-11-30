import { RoutePolicy } from '@/features/access/access.schemas'

export const routes: Record<string, RoutePolicy> = {
  '/panel/seguridad': {
    type: 'private',
    roles: ['SUPERADMINISTRADOR', 'ADMINISTRATIVO', 'EDUCADOR', 'ESTUDIANTE'],
    rewrites: {
      SUPERADMINISTRADOR: '/panel-admin/seguridad',
      ADMINISTRATIVO: '/panel-admin/seguridad',
      EDUCADOR: '/panel-educador/seguridad',
      ESTUDIANTE: '/panel-estudiante/seguridad',
    },
  },
}
