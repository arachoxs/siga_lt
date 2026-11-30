import { RoutePolicy } from '@/features/access/access.schemas'

export const routes: Record<string, RoutePolicy> = {
  '/panel/mi-matricula': {
    type: 'private',
    roles: ['ESTUDIANTE'],
    rewrites: {
      ESTUDIANTE: '/panel-estudiante/mi-matricula',
    },
  },
  '/panel/mi-avance': {
    type: 'private',
    roles: ['ESTUDIANTE'],
    rewrites: {
      ESTUDIANTE: '/panel-estudiante/mi-avance',
    },
  },
  '/panel/mi-perfil': {
    type: 'private',
    roles: ['ESTUDIANTE'],
    rewrites: {
      ESTUDIANTE: '/panel-estudiante/mi-perfil',
    },
  },
}
