import { describe, it, expect } from 'vitest'
import type { AccessRequest } from '@/features/access/access.schemas'
import { accessService } from '@/features/access/access.service'
import { routes } from './auditoria.routes'

const evaluarAuditoria = (req: Omit<AccessRequest, 'pathname'>) =>
  accessService.evaluateRequest({ pathname: '/panel/auditoria', ...req })

describe('auditoria.routes', () => {
  it('define /panel/auditoria como ruta privada con rewrite exclusivo a /panel-admin/auditoria para SUPERADMINISTRADOR', () => {
    expect(routes['/panel/auditoria']).toEqual({
      type: 'private',
      roles: ['SUPERADMINISTRADOR'],
      rewrites: { SUPERADMINISTRADOR: '/panel-admin/auditoria' },
    })
  })

  it('permite acceso y reescritura al SUPERADMINISTRADOR', () => {
    expect(evaluarAuditoria({ isAuthenticated: true, role: 'SUPERADMINISTRADOR' })).toEqual({
      action: 'rewrite',
      destination: '/panel-admin/auditoria',
    })
  })

  it.each(['ADMINISTRATIVO', 'EDUCADOR', 'ESTUDIANTE'] as const)(
    'deniega y redirige a /panel para el rol %s',
    (role) => {
      expect(evaluarAuditoria({ isAuthenticated: true, role })).toEqual({
        action: 'redirect',
        destination: '/panel',
      })
    }
  )

  it('redirige a /login para usuario no autenticado', () => {
    expect(evaluarAuditoria({ isAuthenticated: false, role: null })).toEqual({
      action: 'redirect',
      destination: '/login',
    })
  })
})
