import { describe, it, expect } from 'vitest'
import type { AccessRequest } from '@/features/access/access.schemas'
import { accessService } from '@/features/access/access.service'
import { routes } from './panel.routes'

const evaluarPanel = (req: Omit<AccessRequest, 'pathname'>, pathname = '/panel') =>
  accessService.evaluateRequest({ pathname, ...req })

describe('panel.routes', () => {
  it('define /panel como ruta privada con reescrituras declarativas para todos los roles válidos', () => {
    expect(routes['/panel']).toEqual({
      type: 'private',
      rewrites: {
        SUPERADMINISTRADOR: '/panel-admin',
        ADMINISTRATIVO: '/panel-admin',
        EDUCADOR: '/panel-educador',
        ESTUDIANTE: '/panel-estudiante',
      },
    })
  })

  it.each([
    ['SUPERADMINISTRADOR', '/panel-admin'],
    ['ADMINISTRATIVO', '/panel-admin'],
    ['EDUCADOR', '/panel-educador'],
    ['ESTUDIANTE', '/panel-estudiante'],
  ] as const)('reescribe /panel para rol %s hacia %s', (role, destination) => {
    expect(evaluarPanel({ isAuthenticated: true, role })).toEqual({
      action: 'rewrite',
      destination,
    })
  })

  it('redirige a /login si un usuario no autenticado intenta acceder a /panel', () => {
    expect(evaluarPanel({ isAuthenticated: false, role: null })).toEqual({
      action: 'redirect',
      destination: '/login',
    })
  })

  it.each(['DESCONOCIDO', '', null, undefined])(
    'no reescribe y permite acceso a /panel si el rol es inválido (%s)',
    (role) => {
      expect(evaluarPanel({ isAuthenticated: true, role })).toEqual({ action: 'allow' })
    }
  )

  it('prioriza la activación y redirige a /activar-cuenta si el usuario tiene primerIngreso: true', () => {
    expect(
      evaluarPanel({ isAuthenticated: true, role: 'EDUCADOR', primerIngreso: true })
    ).toEqual({ action: 'redirect', destination: '/activar-cuenta' })
  })

  it.each([false, undefined])(
    'reescribe correctamente a su panel cuando primerIngreso es %s',
    (primerIngreso) => {
      expect(evaluarPanel({ isAuthenticated: true, role: 'EDUCADOR', primerIngreso })).toEqual({
        action: 'rewrite',
        destination: '/panel-educador',
      })
    }
  )

  it('aplica Default Deny hacia /_not-found si un usuario intenta acceder a una subruta no declarada bajo /panel', () => {
    expect(
      evaluarPanel({ isAuthenticated: false, role: null }, '/panel/ruta-inexistente')
    ).toEqual({ action: 'rewrite', destination: '/_not-found' })

    const auth = evaluarPanel(
      { isAuthenticated: true, role: 'EDUCADOR' },
      '/panel/ruta-inexistente'
    )
    expect(auth).toEqual({ action: 'rewrite', destination: '/_not-found' })
  })
})
