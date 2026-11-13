import { describe, it, expect } from 'vitest'
import { routes } from './auth.routes'
import { accessService } from '@/features/access/access.service'

describe('auth.routes', () => {
  it('define /login como guest-only, /auth/callback como public y /activar-cuenta como private', () => {
    expect(routes['/login']).toEqual({ type: 'guest-only' })
    expect(routes['/auth/callback']).toEqual({ type: 'public' })
    expect(routes['/activar-cuenta']).toEqual({ type: 'private' })
  })

  describe('política para /login (guest-only)', () => {
    it('permite acceso a usuarios anónimos (no autenticados)', () => {
      const decision = accessService.evaluateRequest({
        pathname: '/login',
        isAuthenticated: false,
        role: null,
      })

      expect(decision).toEqual({ action: 'allow' })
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

    it('redirige a /activar-cuenta si el usuario autenticado tiene primerIngreso: true e intenta entrar a /login', () => {
      const decision = accessService.evaluateRequest({
        pathname: '/login',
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

  describe('política para /auth/callback (public)', () => {
    it('permite el acceso público a /auth/callback sin importar autenticación o flags', () => {
      // 1. Petición entrante del enlace del correo antes de canjear sesión (anónimo)
      const anonimo = accessService.evaluateRequest({
        pathname: '/auth/callback',
        isAuthenticated: false,
        role: null,
      })
      expect(anonimo).toEqual({ action: 'allow' })

      // 2. Con sesión o con token de onboarding
      const conPrimerIngreso = accessService.evaluateRequest({
        pathname: '/auth/callback',
        isAuthenticated: true,
        role: 'EDUCADOR',
        primerIngreso: true,
      })
      expect(conPrimerIngreso).toEqual({ action: 'allow' })
    })
  })

  describe('política para /activar-cuenta (private/onboarding)', () => {
    it('redirige a /login si un usuario no autenticado intenta acceder a /activar-cuenta', () => {
      const decision = accessService.evaluateRequest({
        pathname: '/activar-cuenta',
        isAuthenticated: false,
        role: null,
      })

      expect(decision).toEqual({
        action: 'redirect',
        destination: '/login',
      })
    })

    it('permite el acceso a /activar-cuenta si el usuario autenticado tiene primerIngreso: true', () => {
      const roles = ['SUPERADMINISTRADOR', 'ADMINISTRATIVO', 'EDUCADOR', 'ESTUDIANTE'] as const

      for (const role of roles) {
        const decision = accessService.evaluateRequest({
          pathname: '/activar-cuenta',
          isAuthenticated: true,
          role,
          primerIngreso: true,
        })

        expect(decision).toEqual({ action: 'allow' })
      }
    })

    it('redirige a / si un usuario ya activado (primerIngreso: false) intenta volver a /activar-cuenta', () => {
      const decision = accessService.evaluateRequest({
        pathname: '/activar-cuenta',
        isAuthenticated: true,
        role: 'EDUCADOR',
        primerIngreso: false,
      })

      expect(decision).toEqual({
        action: 'redirect',
        destination: '/',
      })
    })

    it('redirige a / si un usuario con metadatos legacy (primerIngreso: undefined o null) intenta acceder a /activar-cuenta', () => {
      const decisionUndefined = accessService.evaluateRequest({
        pathname: '/activar-cuenta',
        isAuthenticated: true,
        role: 'EDUCADOR',
        primerIngreso: undefined,
      })
      expect(decisionUndefined).toEqual({
        action: 'redirect',
        destination: '/',
      })

      const decisionNull = accessService.evaluateRequest({
        pathname: '/activar-cuenta',
        isAuthenticated: true,
        role: 'EDUCADOR',
        primerIngreso: null as unknown as boolean,
      })
      expect(decisionNull).toEqual({
        action: 'redirect',
        destination: '/',
      })
    })
  })
})
