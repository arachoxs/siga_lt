import { describe, it, expect } from 'vitest'
import type { AccessRequest } from '@/features/access/access.schemas'
import { accessService } from '@/features/access/access.service'
import { routes } from './programas.routes'

const evaluarProgramas = (req: Omit<AccessRequest, 'pathname'>) =>
  accessService.evaluateRequest({ pathname: '/panel/programas', ...req })

describe('programas.routes', () => {
  it('define /panel/programas como ruta privada con rewrite a /panel-admin/programas para ADMINISTRATIVO y SUPERADMINISTRADOR', () => {
    expect(routes['/panel/programas']).toEqual({
      type: 'private',
      roles: ['ADMINISTRATIVO', 'SUPERADMINISTRADOR'],
      rewrites: {
        ADMINISTRATIVO: '/panel-admin/programas',
        SUPERADMINISTRADOR: '/panel-admin/programas',
      },
    })
  })

  it.each(['ADMINISTRATIVO', 'SUPERADMINISTRADOR'] as const)(
    'reescribe /panel/programas hacia /panel-admin/programas para rol %s',
    (role) => {
      expect(evaluarProgramas({ isAuthenticated: true, role })).toEqual({
        action: 'rewrite',
        destination: '/panel-admin/programas',
      })
    }
  )

  it.each(['EDUCADOR', 'ESTUDIANTE', 'ROL_INVENTADO', '', null, undefined])(
    'bloquea y redirige a /panel cuando un usuario autenticado con rol %s accede a /panel/programas',
    (role) => {
      expect(evaluarProgramas({ isAuthenticated: true, role })).toEqual({
        action: 'redirect',
        destination: '/panel',
      })
    }
  )

  it('redirige a /login si un usuario no autenticado intenta acceder a /panel/programas', () => {
    expect(evaluarProgramas({ isAuthenticated: false, role: null })).toEqual({
      action: 'redirect',
      destination: '/login',
    })
  })

  it.each(['ADMINISTRATIVO', 'SUPERADMINISTRADOR'] as const)(
    'prioriza la activación y redirige a /activar-cuenta si un %s tiene primerIngreso: true',
    (role) => {
      expect(
        evaluarProgramas({ isAuthenticated: true, role, primerIngreso: true })
      ).toEqual({ action: 'redirect', destination: '/activar-cuenta' })
    }
  )

  it.each(['SUPERADMINISTRADOR', 'ADMINISTRATIVO', 'EDUCADOR', 'ESTUDIANTE', null])(
    'rechaza la navegación directa a /panel-admin/programas con not-found para rol %s',
    (role) => {
      expect(
        accessService.evaluateRequest({
          pathname: '/panel-admin/programas',
          isAuthenticated: true,
          role,
        })
      ).toEqual({ action: 'rewrite', destination: '/_not-found' })
    }
  )
})
