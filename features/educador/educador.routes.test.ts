import { describe, expect, it } from 'vitest'
import { routes } from './educador.routes'

describe('educador.routes', () => {
  it('protege las rutas del portal docente únicamente para EDUCADOR', () => {
    expect(routes['/panel/mis-grupos']).toEqual({
      type: 'private',
      roles: ['EDUCADOR'],
      rewrites: { EDUCADOR: '/panel-educador/mis-grupos' },
    })
    expect(routes['/panel/asistencia']).toEqual({
      type: 'private',
      roles: ['EDUCADOR'],
      rewrites: { EDUCADOR: '/panel-educador/asistencia' },
    })
    expect(routes['/panel/evaluaciones']).toEqual({
      type: 'private',
      roles: ['EDUCADOR'],
      rewrites: { EDUCADOR: '/panel-educador/evaluaciones' },
    })
  })
})
