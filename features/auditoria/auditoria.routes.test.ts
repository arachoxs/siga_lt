import { describe, it, expect } from 'vitest'
import { routes } from './auditoria.routes'
import { accessService } from '@/features/access/access.service'

describe('auditoria.routes', () => {
  it('define /panel/auditoria como ruta privada con rewrite exclusivo a /panel-admin/auditoria para SUPERADMINISTRADOR', () => {
    const policy = routes['/panel/auditoria']

    expect(policy).toBeDefined()
    expect(policy.type).toBe('private')
    expect(policy.roles).toEqual(['SUPERADMINISTRADOR'])
    expect(policy.rewrites).toEqual({
      SUPERADMINISTRADOR: '/panel-admin/auditoria',
    })
  })

  it('permite acceso y reescritura al SUPERADMINISTRADOR pero deniega a otros roles o anónimos', () => {
    // 1. Superadministrador -> Reescribe a /panel-admin/auditoria
    const accesoSuperadmin = accessService.evaluateRequest({
      pathname: '/panel/auditoria',
      isAuthenticated: true,
      role: 'SUPERADMINISTRADOR',
    })
    expect(accesoSuperadmin).toEqual({
      action: 'rewrite',
      destination: '/panel-admin/auditoria',
    })

    // 2. Administrativo -> Redirige a /panel (no tiene acceso a auditoría)
    const accesoAdmin = accessService.evaluateRequest({
      pathname: '/panel/auditoria',
      isAuthenticated: true,
      role: 'ADMINISTRATIVO',
    })
    expect(accesoAdmin).toEqual({
      action: 'redirect',
      destination: '/panel',
    })

    // 3. Usuario no autenticado -> Redirige a /login
    const accesoAnonimo = accessService.evaluateRequest({
      pathname: '/panel/auditoria',
      isAuthenticated: false,
      role: null,
    })
    expect(accesoAnonimo).toEqual({
      action: 'redirect',
      destination: '/login',
    })
  })
})
