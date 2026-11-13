import { describe, it, expect } from 'vitest'
import { routes } from './personal.routes'
import { accessService } from '@/features/access/access.service'

describe('personal.routes', () => {
  it('define /panel/personal como ruta privada con rewrite a /panel-admin/personal exclusiva para SUPERADMINISTRADOR', () => {
    const policy = routes['/panel/personal']

    expect(policy).toBeDefined()
    expect(policy.type).toBe('private')
    expect(policy.roles).toEqual(['SUPERADMINISTRADOR'])
    expect(policy.rewrites).toEqual({
      SUPERADMINISTRADOR: '/panel-admin/personal',
    })
  })

  it('reescribe /panel/personal hacia /panel-admin/personal para rol SUPERADMINISTRADOR', () => {
    const decision = accessService.evaluateRequest({
      pathname: '/panel/personal',
      isAuthenticated: true,
      role: 'SUPERADMINISTRADOR',
    })

    expect(decision).toEqual({
      action: 'rewrite',
      destination: '/panel-admin/personal',
    })
  })

  it('bloquea y redirige a /panel si un rol no autorizado intenta acceder a /panel/personal', () => {
    const rolesNoAutorizados = ['ADMINISTRATIVO', 'EDUCADOR', 'ESTUDIANTE'] as const

    for (const role of rolesNoAutorizados) {
      const decision = accessService.evaluateRequest({
        pathname: '/panel/personal',
        isAuthenticated: true,
        role,
      })

      expect(decision).toEqual({
        action: 'redirect',
        destination: '/panel',
      })
    }
  })

  it('redirige a /login si un usuario no autenticado intenta acceder a /panel/personal', () => {
    const decision = accessService.evaluateRequest({
      pathname: '/panel/personal',
      isAuthenticated: false,
      role: null,
    })

    expect(decision).toEqual({
      action: 'redirect',
      destination: '/login',
    })
  })

  it('bloquea y redirige a /panel si el usuario está autenticado pero tiene un rol inválido o nulo', () => {
    const rolesInvalidos = ['ROL_INVENTADO', '', null, undefined]

    for (const role of rolesInvalidos) {
      const decision = accessService.evaluateRequest({
        pathname: '/panel/personal',
        isAuthenticated: true,
        role,
      })

      expect(decision).toEqual({
        action: 'redirect',
        destination: '/panel',
      })
    }
  })

  it('prioriza la activación y redirige a /activar-cuenta si un SUPERADMINISTRADOR tiene primerIngreso: true', () => {
    const decision = accessService.evaluateRequest({
      pathname: '/panel/personal',
      isAuthenticated: true,
      role: 'SUPERADMINISTRADOR',
      primerIngreso: true,
    })

    expect(decision).toEqual({
      action: 'redirect',
      destination: '/activar-cuenta',
    })
  })
})
