import { describe, it, expect } from 'vitest'
import { accessService } from './access.service'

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
