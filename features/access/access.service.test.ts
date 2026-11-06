import { describe, it, expect } from 'vitest'
import { accessService } from './access.service'

describe('accessService.evaluateRequest', () => {
  it('permite acceso a rutas públicas (/login) sin autenticación', () => {
    const decision = accessService.evaluateRequest({
      pathname: '/login',
      isAuthenticated: false,
      role: null,
    })

    expect(decision).toEqual({
      action: 'allow',
    })
  })

  it('redirige a / si un usuario ya autenticado intenta acceder a /login', () => {
    const decision = accessService.evaluateRequest({
      pathname: '/login',
      isAuthenticated: true,
      role: 'SUPERADMINISTRADOR',
    })

    expect(decision).toEqual({
      action: 'redirect',
      destination: '/',
    })
  })
})
