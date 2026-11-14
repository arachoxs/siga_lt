import { describe, it, expect } from 'vitest'
import type { AccessRequest } from './access.schemas'
import { routes } from './access.routes'
import { accessService } from './access.service'

const evaluar = (req: Omit<AccessRequest, 'pathname'>, pathname = '/') =>
  accessService.evaluateRequest({ pathname, ...req })

describe('access.routes', () => {
  it('define / como ruta pública universal', () => {
    expect(routes['/']).toEqual({ type: 'public' })
  })

  it('permite acceso libre a / para usuarios no autenticados (anónimos)', () => {
    expect(evaluar({ isAuthenticated: false, role: null })).toEqual({ action: 'allow' })
  })

  it.each(['SUPERADMINISTRADOR', 'ADMINISTRATIVO', 'EDUCADOR', 'ESTUDIANTE'] as const)(
    'permite acceso libre a / para el rol %s',
    (role) => {
      expect(evaluar({ isAuthenticated: true, role })).toEqual({ action: 'allow' })
    }
  )

  it.each(['HACKER', '', null, undefined])(
    'permite acceso a / incluso si el usuario autenticado tiene rol inválido (%s)',
    (role) => {
      expect(evaluar({ isAuthenticated: true, role })).toEqual({ action: 'allow' })
    }
  )

  it('permite acceso a / incluso si el usuario tiene primerIngreso: true (la landing no se bloquea)', () => {
    expect(evaluar({ isAuthenticated: true, role: 'EDUCADOR', primerIngreso: true })).toEqual({
      action: 'allow',
    })
  })

  it.each(['/home', '/index', '/raiz'])(
    'no confunde la ruta no registrada %s con / y aplica Default Deny hacia /_not-found',
    (pathname) => {
      expect(evaluar({ isAuthenticated: false, role: null }, pathname)).toEqual({
        action: 'rewrite',
        destination: '/_not-found',
      })
    }
  )
})
