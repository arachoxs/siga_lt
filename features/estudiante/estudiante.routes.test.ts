import { describe, expect, it } from 'vitest'
import { routes } from './estudiante.routes'

describe('estudiante.routes', () => {
  it('protege las rutas del portal estudiantil únicamente para ESTUDIANTE', () => {
    expect(routes['/panel/mi-matricula']).toEqual({
      type: 'private',
      roles: ['ESTUDIANTE'],
      rewrites: { ESTUDIANTE: '/panel-estudiante/mi-matricula' },
    })
    expect(routes['/panel/mi-avance']).toEqual({
      type: 'private',
      roles: ['ESTUDIANTE'],
      rewrites: { ESTUDIANTE: '/panel-estudiante/mi-avance' },
    })
    expect(routes['/panel/mi-perfil']).toEqual({
      type: 'private',
      roles: ['ESTUDIANTE'],
      rewrites: { ESTUDIANTE: '/panel-estudiante/mi-perfil' },
    })
  })
})
