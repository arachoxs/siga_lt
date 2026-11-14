import { describe, it, expect } from 'vitest'
import type { AccessRequest } from '@/features/access/access.schemas'
import { accessService } from '@/features/access/access.service'
import { routes } from './personal.routes'

const evaluarPersonal = (req: Omit<AccessRequest, 'pathname'>) =>
  accessService.evaluateRequest({ pathname: '/panel/personal', ...req })

describe('personal.routes', () => {
  it('define /panel/personal como ruta privada con rewrite a /panel-admin/personal exclusiva para SUPERADMINISTRADOR', () => {
    expect(routes['/panel/personal']).toEqual({
      type: 'private',
      roles: ['SUPERADMINISTRADOR'],
      rewrites: { SUPERADMINISTRADOR: '/panel-admin/personal' },
    })
  })

  it('reescribe /panel/personal hacia /panel-admin/personal para rol SUPERADMINISTRADOR', () => {
    expect(evaluarPersonal({ isAuthenticated: true, role: 'SUPERADMINISTRADOR' })).toEqual({
      action: 'rewrite',
      destination: '/panel-admin/personal',
    })
  })

  it.each(['ADMINISTRATIVO', 'EDUCADOR', 'ESTUDIANTE', 'ROL_INVENTADO', '', null, undefined])(
    'bloquea y redirige a /panel cuando un usuario autenticado con rol %s accede a /panel/personal',
    (role) => {
      expect(evaluarPersonal({ isAuthenticated: true, role })).toEqual({
        action: 'redirect',
        destination: '/panel',
      })
    }
  )

  it('redirige a /login si un usuario no autenticado intenta acceder a /panel/personal', () => {
    expect(evaluarPersonal({ isAuthenticated: false, role: null })).toEqual({
      action: 'redirect',
      destination: '/login',
    })
  })

  it('prioriza la activación y redirige a /activar-cuenta si un SUPERADMINISTRADOR tiene primerIngreso: true', () => {
    expect(
      evaluarPersonal({ isAuthenticated: true, role: 'SUPERADMINISTRADOR', primerIngreso: true })
    ).toEqual({ action: 'redirect', destination: '/activar-cuenta' })
  })

  it.each(['SUPERADMINISTRADOR', 'ADMINISTRATIVO', 'EDUCADOR', 'ESTUDIANTE', null])(
    'rechaza la navegación directa a /panel-admin/personal con not-found para rol %s',
    (role) => {
      expect(
        accessService.evaluateRequest({
          pathname: '/panel-admin/personal',
          isAuthenticated: true,
          role,
        })
      ).toEqual({ action: 'rewrite', destination: '/_not-found' })
    }
  )
})
