import { describe, it, expect } from 'vitest'
import { setupActionTest, expectRedirect } from '@/test/action-harness'
import {
  loginAction,
  activarPasswordAction,
  logoutAction,
  getSessionProfileAction,
} from './auth.actions'

function toFormData(entries: Record<string, string>) {
  const formData = new FormData()
  Object.entries(entries).forEach(([key, value]) => formData.append(key, value))
  return formData
}

describe('loginAction', () => {
  const credencialesValidas = {
    email: 'superadmin@siga.edu.co',
    password: 'ValidPassword123!',
  }

  it('rechaza credenciales inválidas y retorna mensaje de error', async () => {
    setupActionTest({
      session: null,
      authUsers: [{ ...credencialesValidas, rol: 'SUPERADMINISTRADOR' }],
    })

    const result = await loginAction(
      toFormData({ email: credencialesValidas.email, password: 'wrongpassword' })
    )

    expect(result).toEqual({
      success: false,
      error: expect.stringMatching(/credenciales/i),
    })
  })

  it('valida campos requeridos antes de intentar autenticar', async () => {
    setupActionTest({ session: null })

    const result = await loginAction(
      toFormData({ email: 'correo-no-valido', password: '' })
    )

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.fieldErrors?.email).toBeDefined()
      expect(result.fieldErrors?.password).toBeDefined()
    }
  })

  it('autentica credenciales válidas y redirige al espacio principal', async () => {
    setupActionTest({
      session: null,
      authUsers: [{ ...credencialesValidas, rol: 'SUPERADMINISTRADOR', activo: true }],
    })

    await expectRedirect(loginAction(toFormData(credencialesValidas)), '/')
  })

  it('rechaza el inicio de sesión y cierra sesión si la cuenta se encuentra inactiva', async () => {
    const fake = setupActionTest({
      session: null,
      authUsers: [{ email: 'inactivo@siga.edu.co', password: 'ValidPassword123!', activo: false }],
    })

    const result = await loginAction(
      toFormData({ email: 'inactivo@siga.edu.co', password: 'ValidPassword123!' })
    )

    expect(result).toEqual({
      success: false,
      error: expect.stringMatching(/inactiva/i),
    })
    const { data } = await fake.client.auth.getUser()
    expect(data.user).toBeNull()
  })
})

describe('activarPasswordAction', () => {
  const contrasenaValida = {
    password: 'NuevaPassword123!',
    confirmacionPassword: 'NuevaPassword123!',
  }

  it('actualiza la contraseña del usuario, apaga primer_ingreso y redirige al espacio correspondiente', async () => {
    let activacionCompletada = false
    setupActionTest({
      session: { id: 'colaborador-1', email: 'colaborador@siga.edu.co', rol: 'EDUCADOR', primer_ingreso: true },
      rpcs: {
        completar_activacion_cuenta: () => {
          activacionCompletada = true
        },
      },
    })

    await expectRedirect(activarPasswordAction(toFormData(contrasenaValida)), '/')

    expect(activacionCompletada).toBe(true)

    // Round-trip: el usuario ya puede iniciar sesión con la nueva contraseña
    await expectRedirect(
      loginAction(toFormData({ email: 'colaborador@siga.edu.co', password: contrasenaValida.password })),
      '/'
    )
  })

  it('rechaza la acción con error de validación si la contraseña no cumple requisitos o no coincide', async () => {
    setupActionTest({ session: { rol: 'EDUCADOR' } })

    const debil = await activarPasswordAction(
      toFormData({ password: 'debil', confirmacionPassword: 'debil' })
    )
    expect(debil.success).toBe(false)
    if (!debil.success) {
      expect(debil.fieldErrors?.password).toBeDefined()
    }

    const distinta = await activarPasswordAction(
      toFormData({ password: 'Valida123!@#', confirmacionPassword: 'Distinta123!@#' })
    )
    expect(distinta.success).toBe(false)
    if (!distinta.success) {
      expect(distinta.fieldErrors?.confirmacionPassword).toBeDefined()
    }
  })

  it('rechaza la acción si no hay usuario autenticado o si tiene rol no autorizado', async () => {
    setupActionTest({ session: null })
    expect(await activarPasswordAction(toFormData(contrasenaValida))).toEqual({
      success: false,
      error: expect.stringMatching(/sesión/i),
    })

    setupActionTest({ session: { rol: 'ESTUDIANTE' } })
    expect(await activarPasswordAction(toFormData(contrasenaValida))).toEqual({
      success: false,
      error: expect.stringMatching(/permisos/i),
    })
  })

  it('retorna error y no completa la activación ni cambia contraseña si falla Auth al actualizar', async () => {
    let activacionCompletada = false
    const fake = setupActionTest({
      session: { id: 'col-1', email: 'col1@siga.edu.co', rol: 'EDUCADOR', primer_ingreso: true },
      rpcs: {
        completar_activacion_cuenta: () => {
          activacionCompletada = true
        },
      },
    })
    fake.failOnce('auth.updateUser', { message: 'Database error updating password' })

    const res = await activarPasswordAction(toFormData(contrasenaValida))
    expect(res).toEqual({
      success: false,
      error: expect.stringMatching(/contraseña/i),
    })
    expect(activacionCompletada).toBe(false)

    const loginConNueva = await loginAction(
      toFormData({ email: 'col1@siga.edu.co', password: contrasenaValida.password })
    )
    expect(loginConNueva.success).toBe(false)
  })

  it('retorna error si falla la RPC completar_activacion_cuenta', async () => {
    const fake = setupActionTest({
      session: { id: 'col-2', rol: 'EDUCADOR', primer_ingreso: true },
    })
    fake.failOnce('rpc.completar_activacion_cuenta', { message: 'RPC execution failed' })

    const res = await activarPasswordAction(toFormData(contrasenaValida))
    expect(res).toEqual({
      success: false,
      error: expect.stringMatching(/estado de la cuenta/i),
    })
  })
})

describe('logoutAction', () => {
  it('cierra la sesión activa y redirige a /', async () => {
    const fake = setupActionTest({
      session: { id: 'usr-1', email: 'user@siga.edu.co', rol: 'ESTUDIANTE' },
    })

    await expectRedirect(logoutAction(), '/')

    const { data } = await fake.client.auth.getUser()
    expect(data.user).toBeNull()
  })

  it('retorna error y conserva la sesión si falla Supabase al cerrar sesión', async () => {
    const fake = setupActionTest({
      session: { id: 'usr-1', email: 'user@siga.edu.co', rol: 'ESTUDIANTE' },
    })
    fake.failOnce('auth.signOut', { message: 'Network error signing out' })

    const res = await logoutAction()

    expect(res).toEqual({
      success: false,
      error: expect.stringMatching(/cerrar.*sesión/i),
    })
    const { data } = await fake.client.auth.getUser()
    expect(data.user?.id).toBe('usr-1')
  })

  it('cierra sesión de forma idempotente cuando no existe sesión activa y redirige a /', async () => {
    setupActionTest({ session: null })

    await expectRedirect(logoutAction(), '/')
  })

  it('acepta invocación con FormData desde formulario HTML y redirige a /', async () => {
    const fake = setupActionTest({
      session: { id: 'usr-2', email: 'admin@siga.edu.co', rol: 'ADMINISTRATIVO' },
    })

    await expectRedirect(logoutAction(new FormData()), '/')

    const { data } = await fake.client.auth.getUser()
    expect(data.user).toBeNull()
  })
})

describe('getSessionProfileAction', () => {
  it('retorna nombre completo, correo y rol válido del usuario autenticado', async () => {
    setupActionTest({
      session: { id: 'doc-1' },
      authUsers: [
        {
          id: 'doc-1',
          email: 'carlos@siga.edu.co',
          rol: 'EDUCADOR',
          user_metadata: { nombre: 'Carlos', apellidos: 'Gómez' },
        },
      ],
    })

    const res = await getSessionProfileAction()

    expect(res).toEqual({
      success: true,
      data: {
        nombre: 'Carlos Gómez',
        email: 'carlos@siga.edu.co',
        rol: 'EDUCADOR',
      },
    })
  })

  it('retorna perfil seguro por defecto si no hay sesión activa o faltan metadatos', async () => {
    setupActionTest({ session: null })
    expect(await getSessionProfileAction()).toEqual({
      success: true,
      data: { nombre: 'Usuario', email: '', rol: null },
    })

    setupActionTest({
      session: { id: 'usr-sin-nombre', email: 'sin-nombre@siga.edu.co', rol: 'ROL_RARITO' },
    })
    expect(await getSessionProfileAction()).toEqual({
      success: true,
      data: { nombre: 'sin-nombre@siga.edu.co', email: 'sin-nombre@siga.edu.co', rol: null },
    })
  })
})
