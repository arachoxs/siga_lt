import { describe, it, expect } from 'vitest'
import { DomainError } from '@/lib/errors'
import { accessService } from './access.service'
import { UsuarioConMetadata } from './access.schemas'

describe('accessService.evaluateRequest', () => {
  it('permite acceso a rutas públicas universales (/) sin importar si está autenticado o no', () => {
    const anon = accessService.evaluateRequest({
      pathname: '/',
      isAuthenticated: false,
      role: null,
    })
    expect(anon).toEqual({ action: 'allow' })

    const authUser = accessService.evaluateRequest({
      pathname: '/',
      isAuthenticated: true,
      role: 'SUPERADMINISTRADOR',
    })
    expect(authUser).toEqual({ action: 'allow' })
  })

  it('permite acceso a rutas solo para invitados (/login) sin autenticación', () => {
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

  it('redirige a /login si un usuario no autenticado intenta acceder a /panel o sus subrutas', () => {
    const decisionPanel = accessService.evaluateRequest({
      pathname: '/panel',
      isAuthenticated: false,
      role: null,
    })

    expect(decisionPanel).toEqual({
      action: 'redirect',
      destination: '/login',
    })

    const decisionSubruta = accessService.evaluateRequest({
      pathname: '/panel/personal',
      isAuthenticated: false,
      role: null,
    })

    expect(decisionSubruta).toEqual({
      action: 'redirect',
      destination: '/login',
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
    const admin = accessService.evaluateRequest({
      pathname: '/panel/personal',
      isAuthenticated: true,
      role: 'ADMINISTRATIVO',
    })

    expect(admin).toEqual({
      action: 'redirect',
      destination: '/panel',
    })

    const educador = accessService.evaluateRequest({
      pathname: '/panel/personal',
      isAuthenticated: true,
      role: 'EDUCADOR',
    })

    expect(educador).toEqual({
      action: 'redirect',
      destination: '/panel',
    })

    const estudiante = accessService.evaluateRequest({
      pathname: '/panel/personal',
      isAuthenticated: true,
      role: 'ESTUDIANTE',
    })

    expect(estudiante).toEqual({
      action: 'redirect',
      destination: '/panel',
    })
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

    const intentoSubruta = accessService.evaluateRequest({
      pathname: '/panel-admin/personal',
      isAuthenticated: true,
      role: 'ADMINISTRATIVO',
      primerIngreso: true,
    })

    expect(intentoSubruta).toEqual({
      action: 'redirect',
      destination: '/activar-cuenta',
    })
  })

  it('permite el acceso a /activar-cuenta si el usuario autenticado tiene primerIngreso: true', () => {
    const decision = accessService.evaluateRequest({
      pathname: '/activar-cuenta',
      isAuthenticated: true,
      role: 'EDUCADOR',
      primerIngreso: true,
    })

    expect(decision).toEqual({
      action: 'allow',
    })
  })

  it('redirige a / si un usuario ya activado (primerIngreso: false) intenta acceder a /activar-cuenta', () => {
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

  it('permite el acceso a rutas públicas universales (/) aunque el usuario tenga primerIngreso: true', () => {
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

  it('redirige a /activar-cuenta si un usuario autenticado con primerIngreso: true intenta acceder a una ruta guest-only (/login)', () => {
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

  it('no redirige a /activar-cuenta si primerIngreso es undefined o null', () => {
    const decisionUndefined = accessService.evaluateRequest({
      pathname: '/panel',
      isAuthenticated: true,
      role: 'SUPERADMINISTRADOR',
      primerIngreso: undefined,
    })

    expect(decisionUndefined).toEqual({
      action: 'rewrite',
      destination: '/panel-admin',
    })

    const decisionNull = accessService.evaluateRequest({
      pathname: '/panel',
      isAuthenticated: true,
      role: 'SUPERADMINISTRADOR',
      primerIngreso: null as unknown as boolean,
    })

    expect(decisionNull).toEqual({
      action: 'rewrite',
      destination: '/panel-admin',
    })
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
