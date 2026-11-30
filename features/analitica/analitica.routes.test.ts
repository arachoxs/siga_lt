import { describe, expect, it } from 'vitest'
import { routes } from './analitica.routes'

describe('analitica.routes', () => {
  it('protege /panel/estudiantes y /panel/dashboards para ADMINISTRATIVO y SUPERADMINISTRADOR', () => {
    expect(routes['/panel/estudiantes']).toEqual({
      type: 'private',
      roles: ['ADMINISTRATIVO', 'SUPERADMINISTRADOR'],
      rewrites: {
        ADMINISTRATIVO: '/panel-admin/estudiantes',
        SUPERADMINISTRADOR: '/panel-admin/estudiantes',
      },
    })
    expect(routes['/panel/dashboards']).toEqual({
      type: 'private',
      roles: ['ADMINISTRATIVO', 'SUPERADMINISTRADOR'],
      rewrites: {
        ADMINISTRATIVO: '/panel-admin/dashboards',
        SUPERADMINISTRADOR: '/panel-admin/dashboards',
      },
    })
  })
})
