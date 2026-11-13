import { describe, it, expect } from 'vitest'
import { DomainError } from '@/lib/errors'
import { accessService } from './access.service'
import { UsuarioConMetadata } from './access.schemas'

describe('accessService.evaluateRequest - Onboarding transversal', () => {
  it('redirige a /activar-cuenta si un usuario autenticado con primerIngreso: true intenta acceder a una ruta privada o protegida', () => {
    const intentoPanel = accessService.evaluateRequest({
      pathname: '/panel',
      isAuthenticated: true,
      role: 'EDUCADOR',
      primerIngreso: true,
    })

    expect(intentoPanel).toEqual({
      action: 'redirect',
      destination: '/activar-cuenta',
    })
  })

  it('no interfiere en rutas si primerIngreso es undefined o null (compatibilidad backward)', () => {
    const decisionUndefined = accessService.evaluateRequest({
      pathname: '/panel',
      isAuthenticated: true,
      role: 'SUPERADMINISTRADOR',
      primerIngreso: undefined,
    })

    expect(decisionUndefined.action).not.toBe('redirect')

    const decisionNull = accessService.evaluateRequest({
      pathname: '/panel',
      isAuthenticated: true,
      role: 'SUPERADMINISTRADOR',
      primerIngreso: null as unknown as boolean,
    })

    expect(decisionNull.action).not.toBe('redirect')
  })
})

describe('accessService.esUsuarioActivo', () => {
  it('retorna true exclusivamente si app_metadata.activo es true', () => {
    const usuarioActivo: UsuarioConMetadata = { app_metadata: { activo: true } }
    expect(accessService.esUsuarioActivo(usuarioActivo)).toBe(true)
  })

  it('retorna false si app_metadata.activo es false, no está definido, o el usuario es nulo/indefinido', () => {
    const usuarioInactivo: UsuarioConMetadata = { app_metadata: { activo: false } }
    expect(accessService.esUsuarioActivo(usuarioInactivo)).toBe(false)

    const usuarioSinActivo: UsuarioConMetadata = { app_metadata: {} }
    expect(accessService.esUsuarioActivo(usuarioSinActivo)).toBe(false)

    const usuarioSinMetadata: UsuarioConMetadata = {}
    expect(accessService.esUsuarioActivo(usuarioSinMetadata)).toBe(false)

    expect(accessService.esUsuarioActivo(null)).toBe(false)
    expect(accessService.esUsuarioActivo(undefined)).toBe(false)
  })
})

describe('accessService.verificarRol', () => {
  it('permite el acceso cuando el rol del usuario está dentro de los roles permitidos', () => {
    expect(() =>
      accessService.verificarRol('SUPERADMINISTRADOR', ['SUPERADMINISTRADOR'])
    ).not.toThrow()

    expect(() =>
      accessService.verificarRol('ADMINISTRATIVO', ['SUPERADMINISTRADOR', 'ADMINISTRATIVO'])
    ).not.toThrow()

    expect(() =>
      accessService.verificarRol('EDUCADOR', ['EDUCADOR'])
    ).not.toThrow()

    expect(() =>
      accessService.verificarRol('ESTUDIANTE', ['ESTUDIANTE'])
    ).not.toThrow()
  })

  it('lanza DomainError cuando el rol del usuario no está dentro de los roles permitidos o es nulo', () => {
    expect(() =>
      accessService.verificarRol('EDUCADOR', ['SUPERADMINISTRADOR'])
    ).toThrowError('No tiene permisos para realizar esta acción.')

    expect(() =>
      accessService.verificarRol(null, ['ADMINISTRATIVO'])
    ).toThrowError('No tiene permisos para realizar esta acción.')

    expect(() =>
      accessService.verificarRol(undefined, ['SUPERADMINISTRADOR', 'ADMINISTRATIVO'])
    ).toThrowError('No tiene permisos para realizar esta acción.')

    expect(() =>
      accessService.verificarRol('ESTUDIANTE', ['EDUCADOR'], 'Mensaje personalizado')
    ).toThrowError('Mensaje personalizado')

    try {
      accessService.verificarRol('ESTUDIANTE', ['EDUCADOR'])
      expect.fail('Debería haber lanzado un DomainError')
    } catch (error) {
      expect(error).toBeInstanceOf(DomainError)
      if (error instanceof DomainError) {
        expect(error.code).toBe('FORBIDDEN')
      }
    }
  })
})
