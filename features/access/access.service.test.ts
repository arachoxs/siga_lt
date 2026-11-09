import { describe, it, expect, vi } from 'vitest'
import { SupabaseClient } from '@supabase/supabase-js'
import { DomainError } from '@/lib/errors'
import { accessService } from './access.service'

function mockSupabase(opciones: {
  activo?: boolean
  error?: { message: string } | null
} = {}) {
  const data = opciones.error ? null : { activo: opciones.activo ?? true }
  const error = opciones.error ?? null

  const mockSingle = vi.fn().mockResolvedValue({ data, error })
  const mockEq = vi.fn().mockReturnValue({ single: mockSingle })
  const mockSelect = vi.fn().mockReturnValue({ eq: mockEq })
  const mockFrom = vi.fn().mockReturnValue({ select: mockSelect })

  return {
    client: { from: mockFrom } as unknown as SupabaseClient,
    from: mockFrom,
    select: mockSelect,
    eq: mockEq,
  }
}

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
  it('retorna true cuando el usuario existe y está activo', async () => {
    const supabase = mockSupabase({ activo: true })

    const result = await accessService.esUsuarioActivo(supabase.client, 'user-1')

    expect(result).toBe(true)
    expect(supabase.from).toHaveBeenCalledWith('usuario')
    expect(supabase.select).toHaveBeenCalledWith('activo')
    expect(supabase.eq).toHaveBeenCalledWith('id_usuario', 'user-1')
  })

  it('retorna false (fail-closed) si el usuario no está activo, no existe o falla la consulta', async () => {
    const supabaseInactivo = mockSupabase({ activo: false })
    const resultInactivo = await accessService.esUsuarioActivo(supabaseInactivo.client, 'user-inactivo')
    expect(resultInactivo).toBe(false)

    const supabaseError = mockSupabase({ error: { message: 'Row not found' } })
    const resultError = await accessService.esUsuarioActivo(supabaseError.client, 'user-inexistente')
    expect(resultError).toBe(false)
  })
})

describe('accessService.esSuperAdmin', () => {
  it('permite la ejecución si el rol es SUPERADMINISTRADOR', () => {
    expect(() => accessService.esSuperAdmin('SUPERADMINISTRADOR')).not.toThrow()
  })

  it('lanza DomainError FORBIDDEN si el rol no es SUPERADMINISTRADOR', () => {
    expect(() => accessService.esSuperAdmin('EDUCADOR', 'Mensaje personalizado')).toThrowError(
      'Mensaje personalizado'
    )
    expect(() => accessService.esSuperAdmin('ESTUDIANTE')).toThrowError(
      'No tiene permisos para realizar esta acción.'
    )
    expect(() => accessService.esSuperAdmin(undefined)).toThrowError(
      'No tiene permisos para realizar esta acción.'
    )
  })

  it('lanza DomainError FORBIDDEN con código FORBIDDEN cuando falla la validación', () => {
    try {
      accessService.esSuperAdmin('EDUCADOR')
      expect.fail('Debería haber lanzado un DomainError')
    } catch (error) {
      expect(error).toBeInstanceOf(DomainError)
      if (error instanceof DomainError) {
        expect(error.code).toBe('FORBIDDEN')
      }
    }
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
