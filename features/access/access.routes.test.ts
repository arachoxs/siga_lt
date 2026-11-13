import { describe, it, expect } from 'vitest'
import { routes } from './access.routes'
import { accessService } from './access.service'

describe('access.routes', () => {
  it('define / como ruta pública universal', () => {
    const policy = routes['/']

    expect(policy).toBeDefined()
    expect(policy.type).toBe('public')
    expect(policy.roles).toBeUndefined()
    expect(policy.rewrites).toBeUndefined()
  })

  it('permite acceso libre a / para usuarios no autenticados (anónimos)', () => {
    const decision = accessService.evaluateRequest({
      pathname: '/',
      isAuthenticated: false,
      role: null,
    })

    expect(decision).toEqual({
      action: 'allow',
    })
  })

  it('permite acceso libre a / para cualquier usuario autenticado sin importar su rol', () => {
    const roles = ['SUPERADMINISTRADOR', 'ADMINISTRATIVO', 'EDUCADOR', 'ESTUDIANTE'] as const

    for (const role of roles) {
      const decision = accessService.evaluateRequest({
        pathname: '/',
        isAuthenticated: true,
        role,
      })

      expect(decision).toEqual({
        action: 'allow',
      })
    }
  })

  it('permite acceso a / incluso si el usuario autenticado tiene roles inválidos o corruptos', () => {
    const rolesInvalidos = ['HACKER', '', null, undefined]

    for (const role of rolesInvalidos) {
      const decision = accessService.evaluateRequest({
        pathname: '/',
        isAuthenticated: true,
        role,
      })

      expect(decision).toEqual({
        action: 'allow',
      })
    }
  })

  it('permite acceso a / incluso si el usuario tiene primerIngreso: true (la landing no se bloquea)', () => {
    const decision = accessService.evaluateRequest({
      pathname: '/',
      isAuthenticated: true,
      role: 'EDUCADOR',
      primerIngreso: true,
    })

    expect(decision).toEqual({
      action: 'allow',
    })
  })

  it('no confunde rutas similares o subrutas inexistentes (ej: //, /home, /index) con la ruta raíz pública', () => {
    const rutasNoPublicas = ['/home', '/index', '/raiz']

    for (const pathname of rutasNoPublicas) {
      const anon = accessService.evaluateRequest({
        pathname,
        isAuthenticated: false,
        role: null,
      })

      // Cualquier otra ruta no registrada aplica Default Deny y redirige al login
      expect(anon).toEqual({
        action: 'redirect',
        destination: '/login',
      })
    }
  })
})
