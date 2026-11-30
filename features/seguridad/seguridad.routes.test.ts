import { describe, expect, it } from 'vitest'
import { routes } from './seguridad.routes'

describe('seguridad.routes', () => {
  it('mapea /panel/seguridad para los cuatro roles hacia cada panel', () => {
    expect(routes['/panel/seguridad']).toEqual({
      type: 'private',
      roles: ['SUPERADMINISTRADOR', 'ADMINISTRATIVO', 'EDUCADOR', 'ESTUDIANTE'],
      rewrites: {
        SUPERADMINISTRADOR: '/panel-admin/seguridad',
        ADMINISTRATIVO: '/panel-admin/seguridad',
        EDUCADOR: '/panel-educador/seguridad',
        ESTUDIANTE: '/panel-estudiante/seguridad',
      },
    })
  })
})
