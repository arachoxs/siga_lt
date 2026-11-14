import { describe, it, expect } from 'vitest'
import { DomainError } from '@/lib/errors'
import { accessService } from './access.service'
import { UsuarioConMetadata } from './access.schemas'

describe('accessService.evaluateRequest - Onboarding transversal', () => {
  it('redirige a /activar-cuenta si un usuario autenticado con primerIngreso: true intenta acceder a una ruta privada o protegida', () => {
    expect(
      accessService.evaluateRequest({
        pathname: '/panel',
        isAuthenticated: true,
        role: 'EDUCADOR',
        primerIngreso: true,
      })
    ).toEqual({ action: 'redirect', destination: '/activar-cuenta' })
  })

  it.each([undefined, null as unknown as boolean])(
    'no interfiere en rutas si primerIngreso es %s (compatibilidad backward)',
    (primerIngreso) => {
      const decision = accessService.evaluateRequest({
        pathname: '/panel',
        isAuthenticated: true,
        role: 'SUPERADMINISTRADOR',
        primerIngreso,
      })

      expect(decision.action).not.toBe('redirect')
    }
  )
})

describe('accessService.evaluateRequest - Default Deny y destinos internos', () => {
  it('retorna not-found cuando un usuario autenticado accede a una ruta no registrada', () => {
    expect(
      accessService.evaluateRequest({
        pathname: '/ruta-inexistente',
        isAuthenticated: true,
        role: 'EDUCADOR',
      })
    ).toEqual({ action: 'rewrite', destination: '/_not-found' })
  })

  it('retorna not-found cuando un usuario no autenticado intenta acceder a una ruta inexistente', () => {
    expect(
      accessService.evaluateRequest({
        pathname: '/ruta-inexistente',
        isAuthenticated: false,
        role: null,
      })
    ).toEqual({ action: 'rewrite', destination: '/_not-found' })
  })

  it('retorna not-found cuando un usuario no autenticado intenta acceder a un destino interno', () => {
    expect(
      accessService.evaluateRequest({
        pathname: '/panel-admin/personal',
        isAuthenticated: false,
        role: null,
      })
    ).toEqual({ action: 'rewrite', destination: '/_not-found' })
  })

  it('redirige a /login cuando un usuario no autenticado intenta acceder a una ruta privada existente', () => {
    expect(
      accessService.evaluateRequest({
        pathname: '/panel',
        isAuthenticated: false,
        role: null,
      })
    ).toEqual({ action: 'redirect', destination: '/login' })

    expect(
      accessService.evaluateRequest({
        pathname: '/panel/personal',
        isAuthenticated: false,
        role: null,
      })
    ).toEqual({ action: 'redirect', destination: '/login' })
  })

  it.each(['SUPERADMINISTRADOR', 'ADMINISTRATIVO', 'EDUCADOR', 'ESTUDIANTE', null])(
    'retorna not-found cuando un usuario autenticado (rol %s) navega directamente a un destino interno',
    (role) => {
      expect(
        accessService.evaluateRequest({
          pathname: '/panel-admin/personal',
          isAuthenticated: true,
          role,
        })
      ).toEqual({ action: 'rewrite', destination: '/_not-found' })

      expect(
        accessService.evaluateRequest({
          pathname: '/panel-admin',
          isAuthenticated: true,
          role,
        })
      ).toEqual({ action: 'rewrite', destination: '/_not-found' })
    }
  )
})

describe('accessService.esUsuarioActivo', () => {
  it('retorna true exclusivamente si app_metadata.activo es true', () => {
    expect(accessService.esUsuarioActivo({ app_metadata: { activo: true } })).toBe(true)
  })

  it.each<UsuarioConMetadata | null | undefined>([
    { app_metadata: { activo: false } },
    { app_metadata: {} },
    {},
    null,
    undefined,
  ])('retorna false cuando el estado activo no es true (%o)', (usuario) => {
    expect(accessService.esUsuarioActivo(usuario)).toBe(false)
  })
})

describe('accessService.verificarRol', () => {
  it.each([
    { rol: 'SUPERADMINISTRADOR', permitidos: ['SUPERADMINISTRADOR'] },
    { rol: 'ADMINISTRATIVO', permitidos: ['SUPERADMINISTRADOR', 'ADMINISTRATIVO'] },
    { rol: 'EDUCADOR', permitidos: ['EDUCADOR'] },
    { rol: 'ESTUDIANTE', permitidos: ['ESTUDIANTE'] },
  ] as const)(
    'permite el acceso cuando el rol $rol está en los permitidos',
    ({ rol, permitidos }) => {
      expect(() => accessService.verificarRol(rol, [...permitidos])).not.toThrow()
    }
  )

  it.each(['EDUCADOR', null, undefined])(
    'lanza DomainError FORBIDDEN cuando el rol (%s) no está permitido',
    (rol) => {
      const fn = () => accessService.verificarRol(rol, ['SUPERADMINISTRADOR', 'ADMINISTRATIVO'])
      expect(fn).toThrow(DomainError)
      expect(fn).toThrow(expect.objectContaining({ code: 'FORBIDDEN' }))
    }
  )

  it('permite sobreescribir el mensaje de error cuando se provee uno personalizado', () => {
    const fn = () => accessService.verificarRol('ESTUDIANTE', ['EDUCADOR'], 'Mensaje personalizado')
    expect(fn).toThrow(DomainError)
    expect(fn).toThrow(
      expect.objectContaining({
        code: 'FORBIDDEN',
        message: 'Mensaje personalizado',
      })
    )
  })
})
