import { describe, it, expect } from 'vitest'
import type { AccessRequest } from '@/features/access/access.schemas'
import { accessService } from '@/features/access/access.service'
import { routes } from './auth.routes'

const evaluar = (pathname: string, req: Omit<AccessRequest, 'pathname'>) =>
  accessService.evaluateRequest({ pathname, ...req })

describe('auth.routes', () => {
  it('define /login como guest-only, /auth/callback como public y /activar-cuenta como private', () => {
    expect(routes['/login']).toEqual({ type: 'guest-only' })
    expect(routes['/auth/callback']).toEqual({ type: 'public' })
    expect(routes['/activar-cuenta']).toEqual({ type: 'private' })
  })

  describe('política para /login (guest-only)', () => {
    it('permite acceso a usuarios anónimos (no autenticados)', () => {
      expect(evaluar('/login', { isAuthenticated: false, role: null })).toEqual({
        action: 'allow',
      })
    })

    it('redirige a / si un usuario ya autenticado intenta acceder a /login', () => {
      expect(evaluar('/login', { isAuthenticated: true, role: 'SUPERADMINISTRADOR' })).toEqual({
        action: 'redirect',
        destination: '/',
      })
    })

    it('redirige a /activar-cuenta si el usuario autenticado tiene primerIngreso: true e intenta entrar a /login', () => {
      expect(
        evaluar('/login', { isAuthenticated: true, role: 'EDUCADOR', primerIngreso: true })
      ).toEqual({ action: 'redirect', destination: '/activar-cuenta' })
    })
  })

  describe('política para /auth/callback (public)', () => {
    it('permite acceso público a /auth/callback sin importar autenticación o flags', () => {
      expect(evaluar('/auth/callback', { isAuthenticated: false, role: null })).toEqual({
        action: 'allow',
      })
      expect(
        evaluar('/auth/callback', { isAuthenticated: true, role: 'EDUCADOR', primerIngreso: true })
      ).toEqual({ action: 'allow' })
    })
  })

  describe('política para /activar-cuenta (private/onboarding)', () => {
    it('redirige a /login si un usuario no autenticado intenta acceder a /activar-cuenta', () => {
      expect(evaluar('/activar-cuenta', { isAuthenticated: false, role: null })).toEqual({
        action: 'redirect',
        destination: '/login',
      })
    })

    it.each(['SUPERADMINISTRADOR', 'ADMINISTRATIVO', 'EDUCADOR', 'ESTUDIANTE'] as const)(
      'permite el acceso a /activar-cuenta para rol %s cuando primerIngreso es true',
      (role) => {
        expect(
          evaluar('/activar-cuenta', { isAuthenticated: true, role, primerIngreso: true })
        ).toEqual({ action: 'allow' })
      }
    )

    it.each([false, undefined, null as unknown as boolean])(
      'redirige a / si el usuario intenta acceder a /activar-cuenta con primerIngreso: %s',
      (primerIngreso) => {
        expect(
          evaluar('/activar-cuenta', { isAuthenticated: true, role: 'EDUCADOR', primerIngreso })
        ).toEqual({ action: 'redirect', destination: '/' })
      }
    )
  })
})
