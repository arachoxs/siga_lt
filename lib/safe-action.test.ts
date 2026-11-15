import { describe, it, expect, vi } from 'vitest'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { setupActionTest, expectRedirect } from '@/test/action-harness'
import { createBaseAction, createAction, createAdminAction } from './safe-action'
import { DomainError } from './errors'

describe('createBaseAction pipeline', () => {
  it('retorna error de validación cuando los datos no cumplen con el schema', async () => {
    const schema = z.object({
      email: z.string().email('Correo inválido'),
      age: z.coerce.number().min(18, 'Debe ser mayor de edad'),
    })

    const action = createBaseAction({
      schema,
      handler: async () => 'ok',
    })

    const formData = new FormData()
    formData.append('email', 'no-es-un-email')
    formData.append('age', '15')

    expect(await action(formData)).toEqual({
      success: false,
      error: 'Por favor verifique los campos marcados.',
      fieldErrors: {
        email: ['Correo inválido'],
        age: ['Debe ser mayor de edad'],
      },
    })
  })

  it('captura DomainError y expone su mensaje en ActionError sin loguear en consola si no tiene cause', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const action = createBaseAction({
      handler: async () => {
        throw new DomainError('Credenciales incorrectas', 'INVALID_CREDENTIALS')
      },
    })

    expect(await action({})).toEqual({
      success: false,
      error: 'Credenciales incorrectas',
    })
    expect(consoleSpy).not.toHaveBeenCalled()
  })

  it('registra en consola cuando DomainError incluye cause técnica', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const technicalCause = { code: '23505', details: 'duplicate key value' }
    const action = createBaseAction({
      handler: async () => {
        throw new DomainError('Error en base de datos', 'DATABASE_ERROR', {
          cause: technicalCause,
        })
      },
    })

    expect(await action({})).toEqual({
      success: false,
      error: 'Error en base de datos',
    })
    expect(consoleSpy).toHaveBeenCalledWith(
      '[Action Error][DATABASE_ERROR]:',
      expect.objectContaining({ cause: technicalCause })
    )
  })

  it('oculta errores no controlados y expone un mensaje genérico de servidor', async () => {
    const action = createBaseAction({
      handler: async () => {
        throw new Error('Database connection failed - secret credentials leaked')
      },
    })

    expect(await action({})).toEqual({
      success: false,
      error: 'Ocurrió un error inesperado en el servidor. Por favor intente más tarde.',
    })
  })

  it('relanza errores de redirección de Next.js', async () => {
    const action = createBaseAction({
      handler: async () => {
        redirect('/admin')
      },
    })

    await expectRedirect(action({}), '/admin')
  })

  it('ejecuta el handler con éxito y retorna ActionSuccess con data tipada', async () => {
    const action = createBaseAction({
      schema: z.object({ name: z.string() }),
      handler: async ({ input }) => ({ greeting: `Hola ${input.name}` }),
    })

    expect(await action({ name: 'Juan' })).toEqual({
      success: true,
      data: { greeting: 'Hola Juan' },
    })
  })
})

describe('createAction pipeline', () => {
  it('inyecta el cliente de Supabase para consultar y mutar datos', async () => {
    setupActionTest({
      session: null,
      seed: { usuario: [{ numero_documento: '1000000001', nombre: 'Carlos' }] },
    })

    const action = createAction({
      schema: z.object({ documento: z.string() }),
      handler: async ({ input, supabase }) => {
        const { data } = await supabase
          .from('usuario')
          .select('nombre')
          .eq('numero_documento', input.documento)
          .maybeSingle()
        return data
      },
    })

    expect(await action({ documento: '1000000001' })).toEqual({
      success: true,
      data: { nombre: 'Carlos' },
    })
  })

  it('permite ejecutar la acción sin sesión cuando no se pasan roles o la lista está vacía', async () => {
    setupActionTest({ session: null })

    const actionSinRoles = createAction({ handler: async () => 'sin-roles' })
    const actionRolesVacios = createAction({ roles: [], handler: async () => 'roles-vacios' })

    expect(await actionSinRoles()).toEqual({ success: true, data: 'sin-roles' })
    expect(await actionRolesVacios()).toEqual({ success: true, data: 'roles-vacios' })
  })

  it('rechaza la acción cuando se especifican roles y no hay sesión activa', async () => {
    setupActionTest({ session: null })

    const action = createAction({
      roles: ['SUPERADMINISTRADOR'],
      handler: async () => 'ok',
    })

    expect(await action()).toEqual({
      success: false,
      error: 'Sesión no válida o expirada.',
    })
  })

  it('rechaza la acción con el mensaje predeterminado cuando el rol del usuario no está permitido', async () => {
    setupActionTest({ session: { id: 'user-1', rol: 'ESTUDIANTE' } })

    const action = createAction({
      roles: ['EDUCADOR', 'ADMINISTRATIVO'],
      handler: async () => 'ok',
    })

    expect(await action()).toEqual({
      success: false,
      error: 'No tiene permisos para realizar esta acción.',
    })
  })

  it('ejecuta el handler cuando el usuario tiene un rol válido', async () => {
    setupActionTest({ session: { id: 'user-profesor', rol: 'EDUCADOR' } })

    const action = createAction({
      roles: ['EDUCADOR', 'ADMINISTRATIVO'],
      handler: async ({ supabase }) => {
        const { data } = await supabase.auth.getUser()
        return { autorizado: true, userId: data.user?.id }
      },
    })

    expect(await action()).toEqual({
      success: true,
      data: { autorizado: true, userId: 'user-profesor' },
    })
  })
})

describe('createAdminAction pipeline', () => {
  it('rechaza la acción cuando no hay sesión de usuario activa', async () => {
    setupActionTest({ session: null })

    const adminAction = createAdminAction({ handler: async () => 'ok' })

    expect(await adminAction({})).toEqual({
      success: false,
      error: 'Sesión no válida o expirada.',
    })
  })

  it('rechaza la acción cuando el usuario no tiene rol SUPERADMINISTRADOR', async () => {
    setupActionTest({ session: { id: 'user-educador-id', rol: 'EDUCADOR' } })

    const handlerMock = vi.fn().mockResolvedValue('ok')
    const adminAction = createAdminAction({
      errorMessage: 'Permisos insuficientes para esta operación.',
      handler: handlerMock,
    })

    expect(await adminAction({})).toEqual({
      success: false,
      error: 'Permisos insuficientes para esta operación.',
    })
    expect(handlerMock).not.toHaveBeenCalled()
  })

  it('ejecuta el handler inyectando supabase (admin) y user cuando el usuario es SUPERADMINISTRADOR', async () => {
    const fake = setupActionTest({
      session: { id: 'superadmin-id', rol: 'SUPERADMINISTRADOR' },
      authUsers: [{ id: 'target-1', rol: 'EDUCADOR', activo: true }],
    })

    const adminAction = createAdminAction({
      handler: async ({ supabase, user }) => {
        await supabase.auth.admin.updateUserById('target-1', { app_metadata: { activo: false } })
        return { ok: true, adminId: user.id }
      },
    })

    expect(await adminAction({})).toEqual({
      success: true,
      data: { ok: true, adminId: 'superadmin-id' },
    })
    expect(fake.auth.findUser('target-1')?.app_metadata.activo).toBe(false)
  })
})
