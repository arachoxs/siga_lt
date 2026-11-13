import { describe, it, expect } from 'vitest'
import { setupActionTest, expectRedirect } from '@/test/action-harness'
import { loginAction, activarPasswordAction } from './auth.actions'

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
      error: 'Credenciales inválidas. Por favor verifique sus datos.',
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
      error: 'Su cuenta se encuentra inactiva. Por favor comuníquese con la administración.',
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
    const sinSesion = await activarPasswordAction(toFormData(contrasenaValida))
    expect(sinSesion).toEqual({
      success: false,
      error: 'Sesión no válida o expirada.',
    })

    setupActionTest({ session: { rol: 'ESTUDIANTE' } })
    const rolNoAutorizado = await activarPasswordAction(toFormData(contrasenaValida))
    expect(rolNoAutorizado).toEqual({
      success: false,
      error: 'No tiene permisos para realizar esta acción.',
    })
  })

  it('retorna error y no completa la activación ni cambia contraseña si falla Auth o la RPC', async () => {
    let activacionCompletada = false
    const fakeAuthErr = setupActionTest({
      session: { id: 'col-1', email: 'col1@siga.edu.co', rol: 'EDUCADOR', primer_ingreso: true },
      rpcs: {
        completar_activacion_cuenta: () => {
          activacionCompletada = true
        },
      },
    })
    fakeAuthErr.failOnce('auth.updateUser', { message: 'Database error updating password' })

    const resAuthErr = await activarPasswordAction(toFormData(contrasenaValida))
    expect(resAuthErr).toEqual({
      success: false,
      error: 'Error al establecer la contraseña. Por favor intente nuevamente.',
    })
    expect(activacionCompletada).toBe(false)

    const loginConNueva = await loginAction(
      toFormData({ email: 'col1@siga.edu.co', password: contrasenaValida.password })
    )
    expect(loginConNueva.success).toBe(false)

    const fakeRpcErr = setupActionTest({
      session: { id: 'col-2', rol: 'EDUCADOR', primer_ingreso: true },
    })
    fakeRpcErr.failOnce('rpc.completar_activacion_cuenta', { message: 'RPC execution failed' })

    const resRpcErr = await activarPasswordAction(toFormData(contrasenaValida))
    expect(resRpcErr).toEqual({
      success: false,
      error: 'Error al actualizar el estado de la cuenta. Por favor intente nuevamente.',
    })
  })
})
