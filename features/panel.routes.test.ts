import { describe, it, expect } from 'vitest'
import { routes } from './panel.routes'
import { accessService } from '@/features/access/access.service'

describe('panel.routes', () => {
  it('define /panel como ruta privada con reescrituras declarativas para todos los roles válidos', () => {
    const policy = routes['/panel']

    expect(policy).toBeDefined()
    expect(policy.type).toBe('private')
    expect(policy.rewrites).toEqual({
      SUPERADMINISTRADOR: '/panel-admin',
      ADMINISTRATIVO: '/panel-admin',
      EDUCADOR: '/panel-educador',
      ESTUDIANTE: '/panel-estudiante',
    })
  })

  it('reescribe /panel hacia /panel-admin para roles SUPERADMINISTRADOR y ADMINISTRATIVO', () => {
    const superadmin = accessService.evaluateRequest({
      pathname: '/panel',
      isAuthenticated: true,
      role: 'SUPERADMINISTRADOR',
    })

    expect(superadmin).toEqual({
      action: 'rewrite',
      destination: '/panel-admin',
    })

    const admin = accessService.evaluateRequest({
      pathname: '/panel',
      isAuthenticated: true,
      role: 'ADMINISTRATIVO',
    })

    expect(admin).toEqual({
      action: 'rewrite',
      destination: '/panel-admin',
    })
  })

  it('reescribe /panel hacia /panel-educador para EDUCADOR y hacia /panel-estudiante para ESTUDIANTE', () => {
    const educador = accessService.evaluateRequest({
      pathname: '/panel',
      isAuthenticated: true,
      role: 'EDUCADOR',
    })

    expect(educador).toEqual({
      action: 'rewrite',
      destination: '/panel-educador',
    })

    const estudiante = accessService.evaluateRequest({
      pathname: '/panel',
      isAuthenticated: true,
      role: 'ESTUDIANTE',
    })

    expect(estudiante).toEqual({
      action: 'rewrite',
      destination: '/panel-estudiante',
    })
  })

  it('redirige a /login si un usuario no autenticado intenta acceder a /panel', () => {
    const anon = accessService.evaluateRequest({
      pathname: '/panel',
      isAuthenticated: false,
      role: null,
    })

    expect(anon).toEqual({
      action: 'redirect',
      destination: '/login',
    })
  })

  it('no reescribe y permite acceso a /panel si el rol es inválido o corrupto', () => {
    const rolesInvalidos = ['DESCONOCIDO', '', null, undefined]

    for (const role of rolesInvalidos) {
      const decision = accessService.evaluateRequest({
        pathname: '/panel',
        isAuthenticated: true,
        role,
      })

      expect(decision).toEqual({
        action: 'allow',
      })
    }
  })

  it('prioriza la activación y redirige a /activar-cuenta si el usuario tiene primerIngreso: true', () => {
    const decision = accessService.evaluateRequest({
      pathname: '/panel',
      isAuthenticated: true,
      role: 'EDUCADOR',
      primerIngreso: true,
    })

    expect(decision).toEqual({
      action: 'redirect',
      destination: '/activar-cuenta',
    })
  })
})
