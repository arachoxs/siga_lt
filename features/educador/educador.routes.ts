import { RoutePolicy } from '@/features/access/access.schemas'

export const routes: Record<string, RoutePolicy> = {
  '/panel/mis-grupos': {
    type: 'private',
    roles: ['EDUCADOR'],
    rewrites: {
      EDUCADOR: '/panel-educador/mis-grupos',
    },
  },
  '/panel/asistencia': {
    type: 'private',
    roles: ['EDUCADOR'],
    rewrites: {
      EDUCADOR: '/panel-educador/asistencia',
    },
  },
  '/panel/evaluaciones': {
    type: 'private',
    roles: ['EDUCADOR'],
    rewrites: {
      EDUCADOR: '/panel-educador/evaluaciones',
    },
  },
}
