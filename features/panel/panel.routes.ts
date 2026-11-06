import { RoutePolicy } from '@/features/access/access.schemas'

export const routes: Record<string, RoutePolicy> = {
  '/panel': {
    type: 'private',
    rewrites: {
      SUPERADMINISTRADOR: '/panel-admin',
      ADMINISTRATIVO: '/panel-admin',
      EDUCADOR: '/panel-educador',
      ESTUDIANTE: '/panel-estudiante',
    },
  },
}
