import { describe, it, expect, vi, beforeEach } from 'vitest'
import { z } from 'zod'
import { createBaseAction, createAction, createAdminAction } from './safe-action'
import { DomainError } from './errors'
import * as serverClient from '@/lib/supabase/server'
import * as adminClient from '@/lib/supabase/admin'

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

vi.mock('@/lib/supabase/admin', () => ({
  createAdminClient: vi.fn(),
}))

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

    const result = await action(formData)

    expect(result).toEqual({
      success: false,
      error: 'Por favor verifique los campos marcados.',
      fieldErrors: {
        email: ['Correo inválido'],
        age: ['Debe ser mayor de edad'],
      },
    })
  })

  it('captura DomainError y expone su mensaje en ActionError', async () => {
    const action = createBaseAction({
      handler: async () => {
        throw new DomainError('Credenciales incorrectas', 'INVALID_CREDENTIALS')
      },
    })

    const result = await action({})

    expect(result).toEqual({
      success: false,
      error: 'Credenciales incorrectas',
    })
  })

  it('oculta errores no controlados y expone un mensaje genérico de servidor', async () => {
    const action = createBaseAction({
      handler: async () => {
        throw new Error('Database connection failed - secret credentials leaked')
      },
    })

    const result = await action({})

    expect(result).toEqual({
      success: false,
      error: 'Ocurrió un error inesperado en el servidor. Por favor intente más tarde.',
    })
  })

  it('relanza errores de redirección de Next.js', async () => {
    const redirectError = Object.assign(new Error('NEXT_REDIRECT'), {
      digest: 'NEXT_REDIRECT;replace;/admin;307;',
    })

    const action = createBaseAction({
      handler: async () => {
        throw redirectError
      },
    })

    await expect(action({})).rejects.toThrow('NEXT_REDIRECT')
  })

  it('ejecuta el handler con éxito y retorna ActionSuccess con data tipada', async () => {
    const schema = z.object({
      name: z.string(),
    })

    const action = createBaseAction({
      schema,
      handler: async ({ input }) => {
        return { greeting: `Hola ${input.name}` }
      },
    })

    const result = await action({ name: 'Juan' })

    expect(result).toEqual({
      success: true,
      data: { greeting: 'Hola Juan' },
    })
  })
})

describe('createAction pipeline', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('resuelve e inyecta automáticamente el cliente de Supabase de sesión', async () => {
    const fakeSessionClient = { auth: { fake: 'session-client' } }
    vi.mocked(serverClient.createClient).mockResolvedValue(
      fakeSessionClient as unknown as Awaited<ReturnType<typeof serverClient.createClient>>
    )

    let contextCapturado: unknown = null
    const action = createAction({
      schema: z.object({ id: z.number() }),
      handler: async (ctx) => {
        contextCapturado = ctx
        return { ok: true }
      },
    })

    const result = await action({ id: 10 })

    expect(result).toEqual({
      success: true,
      data: { ok: true },
    })
    expect(serverClient.createClient).toHaveBeenCalled()
    expect(contextCapturado).toEqual({
      input: { id: 10 },
      supabase: fakeSessionClient,
    })
  })

  it('se salta la validación de rol cuando no se pasan roles o la lista está vacía', async () => {
    const fakeSessionClient = { auth: { getUser: vi.fn() } }
    vi.mocked(serverClient.createClient).mockResolvedValue(
      fakeSessionClient as unknown as Awaited<ReturnType<typeof serverClient.createClient>>
    )

    const actionSinRoles = createAction({
      handler: async () => 'sin-roles',
    })
    const actionRolesVacios = createAction({
      roles: [],
      handler: async () => 'roles-vacios',
    })

    const res1 = await actionSinRoles()
    const res2 = await actionRolesVacios()

    expect(res1).toEqual({ success: true, data: 'sin-roles' })
    expect(res2).toEqual({ success: true, data: 'roles-vacios' })
    expect(fakeSessionClient.auth.getUser).not.toHaveBeenCalled()
  })

  it('rechaza la acción cuando se especifican roles y no hay sesión activa', async () => {
    vi.mocked(serverClient.createClient).mockResolvedValue({
      auth: {
        getUser: vi.fn(async () => ({
          data: { user: null },
          error: null,
        })),
      },
    } as unknown as Awaited<ReturnType<typeof serverClient.createClient>>)

    const action = createAction({
      roles: ['SUPERADMINISTRADOR'],
      handler: async () => 'ok',
    })

    const result = await action()

    expect(result).toEqual({
      success: false,
      error: 'Sesión no válida o expirada.',
    })
  })

  it('rechaza la acción con el mensaje predeterminado cuando el rol del usuario no está permitido', async () => {
    vi.mocked(serverClient.createClient).mockResolvedValue({
      auth: {
        getUser: vi.fn(async () => ({
          data: {
            user: {
              id: 'user-1',
              app_metadata: { rol: 'ESTUDIANTE' },
            },
          },
          error: null,
        })),
      },
    } as unknown as Awaited<ReturnType<typeof serverClient.createClient>>)

    const action = createAction({
      roles: ['EDUCADOR', 'ADMINISTRATIVO'],
      handler: async () => 'ok',
    })

    const result = await action()

    expect(result).toEqual({
      success: false,
      error: 'No tiene permisos para realizar esta acción.',
    })
  })

  it('ejecuta el handler cuando el usuario tiene un rol válido', async () => {
    const mockUser = {
      id: 'user-profesor',
      app_metadata: { rol: 'EDUCADOR' },
    }
    const fakeSessionClient = {
      auth: {
        getUser: vi.fn(async () => ({
          data: { user: mockUser },
          error: null,
        })),
      },
    }
    vi.mocked(serverClient.createClient).mockResolvedValue(
      fakeSessionClient as unknown as Awaited<ReturnType<typeof serverClient.createClient>>
    )

    let contextCapturado: unknown = null
    const action = createAction({
      roles: ['EDUCADOR', 'ADMINISTRATIVO'],
      handler: async (ctx) => {
        contextCapturado = ctx
        return { autorizado: true }
      },
    })

    const result = await action()

    expect(result).toEqual({
      success: true,
      data: { autorizado: true },
    })
    expect(contextCapturado).toEqual({
      input: undefined,
      supabase: fakeSessionClient,
    })
  })
})

describe('createAdminAction pipeline', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('rechaza la acción con error cuando no hay sesión de usuario activa', async () => {
    vi.mocked(serverClient.createClient).mockResolvedValue({
      auth: {
        getUser: vi.fn(async () => ({
          data: { user: null },
          error: null,
        })),
      },
    } as unknown as Awaited<ReturnType<typeof serverClient.createClient>>)

    const adminAction = createAdminAction({
      handler: async () => 'ok',
    })

    const result = await adminAction({})

    expect(result).toEqual({
      success: false,
      error: 'Sesión no válida o expirada.',
    })
  })

  it('rechaza la acción con error cuando el usuario no tiene rol SUPERADMINISTRADOR', async () => {
    vi.mocked(serverClient.createClient).mockResolvedValue({
      auth: {
        getUser: vi.fn(async () => ({
          data: {
            user: {
              id: 'user-educador-id',
              app_metadata: { rol: 'EDUCADOR' },
            },
          },
          error: null,
        })),
      },
    } as unknown as Awaited<ReturnType<typeof serverClient.createClient>>)

    const handlerMock = vi.fn().mockResolvedValue('ok')
    const adminAction = createAdminAction({
      errorMessage: 'Permisos insuficientes para esta operación.',
      handler: handlerMock,
    })

    const result = await adminAction({})

    expect(result).toEqual({
      success: false,
      error: 'Permisos insuficientes para esta operación.',
    })
    expect(handlerMock).not.toHaveBeenCalled()
  })

  it('ejecuta el handler inyectando supabase (admin) y user cuando el usuario es SUPERADMINISTRADOR', async () => {
    const mockUser = {
      id: 'superadmin-id',
      app_metadata: { rol: 'SUPERADMINISTRADOR' },
    }
    const fakeServerSupabase = {
      auth: {
        getUser: vi.fn(async () => ({
          data: { user: mockUser },
          error: null,
        })),
      },
    }
    const fakeAdminSupabase = {
      auth: { admin: {} },
    }

    vi.mocked(serverClient.createClient).mockResolvedValue(
      fakeServerSupabase as unknown as Awaited<ReturnType<typeof serverClient.createClient>>
    )
    vi.mocked(adminClient.createAdminClient).mockReturnValue(
      fakeAdminSupabase as unknown as ReturnType<typeof adminClient.createAdminClient>
    )

    let contextCapturado: unknown = null
    const adminAction = createAdminAction({
      handler: async (ctx) => {
        contextCapturado = ctx
        return { ok: true }
      },
    })

    const result = await adminAction({})

    expect(result).toEqual({
      success: true,
      data: { ok: true },
    })
    expect(contextCapturado).toEqual({
      input: undefined,
      supabase: fakeAdminSupabase,
      user: mockUser,
    })
  })
})
