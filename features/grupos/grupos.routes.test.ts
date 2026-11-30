import { describe, expect, it } from 'vitest'
import { routes } from './grupos.routes'

describe('grupos.routes', () => {
  it('protege /panel/grupos para ADMINISTRATIVO y SUPERADMINISTRADOR', () => {
    expect(routes['/panel/grupos']).toEqual({
      type: 'private',
      roles: ['ADMINISTRATIVO', 'SUPERADMINISTRADOR'],
      rewrites: {
        ADMINISTRATIVO: '/panel-admin/grupos',
        SUPERADMINISTRADOR: '/panel-admin/grupos',
      },
    })
  })
})
