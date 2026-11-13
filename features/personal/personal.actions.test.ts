import { describe, it, expect, vi, beforeEach } from 'vitest'
import { registerPersonalAction, desactivarPersonalAction, listPersonalAction } from './personal.actions'
import { PersonalColaborador } from './personal.schemas'
import * as adminClient from '@/lib/supabase/admin'
import * as serverClient from '@/lib/supabase/server'

vi.mock('@/lib/supabase/admin', () => ({
  createAdminClient: vi.fn(),
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

interface UsuarioFilaBD {
  id_usuario: string
  nombre_de_usuario: string
  tipo_documento: string
  numero_documento: string
  nombre: string
  apellidos: string
  fecha_nacimiento: string
  genero: string
  pais_origen: string
  ciudad_origen: string | null
  activo: boolean
  fecha_aceptacion_datos: string
}

function crearUsuarioFicticio(override: Partial<UsuarioFilaBD> = {}): UsuarioFilaBD {
  return {
    id_usuario: 'b3c4d5e6-7890-4abc-def1-234567890abc',
    nombre_de_usuario: 'usuario.existente',
    tipo_documento: 'CC',
    numero_documento: '1000000001',
    nombre: 'Carlos',
    apellidos: 'Gómez',
    fecha_nacimiento: '1995-04-12',
    genero: 'MASCULINO',
    pais_origen: 'Colombia',
    ciudad_origen: 'Pereira',
    activo: true,
    fecha_aceptacion_datos: new Date().toISOString(),
    ...override,
  }
}

function mockSupabase(estadoInicial: {
  usuarios?: UsuarioFilaBD[]
  authEmails?: string[]
  errorInsertUsuario?: { message: string } | null
  errorUpdateUserById?: { message: string } | null
  rolUsuarioActual?: string | null
  idUsuarioActual?: string | null
  personalVista?: PersonalColaborador[]
  totalPersonal?: number
} = {}) {
  const usuarios = estadoInicial.usuarios ?? []
  const authEmails = new Set(estadoInicial.authEmails ?? [])
  const errorInsertUsuario = estadoInicial.errorInsertUsuario ?? null
  const errorUpdateUserById = estadoInicial.errorUpdateUserById ?? null
  const rolUsuarioActual =
    estadoInicial.rolUsuarioActual !== undefined
      ? estadoInicial.rolUsuarioActual
      : 'SUPERADMINISTRADOR'
  const idUsuarioActual =
    estadoInicial.idUsuarioActual !== undefined
      ? estadoInicial.idUsuarioActual
      : 'superadmin-sesion-id'
  const inserciones: Record<string, unknown[]> = { usuario: [], registro_auditoria: [] }

  const mockUpdateEq = vi.fn().mockResolvedValue({ error: null })
  const mockUpdate = vi.fn().mockReturnValue({ eq: mockUpdateEq })

  const serverSupabaseMock = {
    auth: {
      getUser: vi.fn(async () => ({
        data: {
          user: rolUsuarioActual
            ? {
                id: idUsuarioActual,
                app_metadata: { rol: rolUsuarioActual },
              }
            : null,
        },
        error: null,
      })),
    },
    from: vi.fn(() => ({
      update: mockUpdate,
    })),
    _mockUpdate: mockUpdate,
    _mockUpdateEq: mockUpdateEq,
  }

  vi.mocked(serverClient.createClient).mockResolvedValue(
    serverSupabaseMock as unknown as Awaited<ReturnType<typeof serverClient.createClient>>
  )

  const supabaseMock = {
    server: serverSupabaseMock,
    from: vi.fn((table: string) => {
      if (table === 'vista_personal') {
        let fromIndex = 0
        let toIndex = 9

        const queryBuilder = {
          order: vi.fn().mockReturnThis(),
          range: vi.fn((from: number, to: number) => {
            fromIndex = from
            toIndex = to
            return queryBuilder
          }),
          then<TResult = { data: PersonalColaborador[]; count: number; error: null | { message: string } }>(
            onfulfilled?: (value: { data: PersonalColaborador[]; count: number; error: null | { message: string } }) => TResult | PromiseLike<TResult>
          ): Promise<TResult> {
            const list = estadoInicial.personalVista ?? []
            const data = list.slice(fromIndex, toIndex + 1)
            const count = estadoInicial.totalPersonal ?? list.length
            const result = { data, count, error: null }
            const promise = Promise.resolve(result)
            return onfulfilled ? promise.then(onfulfilled) : (promise as unknown as Promise<TResult>)
          },
        }
        return {
          select: vi.fn(() => queryBuilder),
        }
      }

      return {
        select: vi.fn(() => ({
          eq: vi.fn((field: string, value: unknown) => ({
            maybeSingle: vi.fn(async () => {
              if (table === 'usuario') {
                const row = usuarios.find((u) => u[field as keyof UsuarioFilaBD] === value)
                return { data: row ?? null, error: null }
              }
              return { data: null, error: null }
            }),
          })),
        })),
        insert: vi.fn(async (payload: unknown) => {
          if (table === 'usuario' && errorInsertUsuario) {
            return { data: null, error: errorInsertUsuario }
          }
          inserciones[table].push(payload)
          return { data: payload, error: null }
        }),
        update: mockUpdate,
      }
    }),
    _mockUpdate: mockUpdate,
    _mockUpdateEq: mockUpdateEq,
    auth: {
      admin: {
        inviteUserByEmail: vi.fn(async (email: string) => {
          if (authEmails.has(email)) {
            return {
              data: { user: null },
              error: { message: 'A user with this email address has already been registered' },
            }
          }
          return {
            data: {
              user: {
                id: 'e7f8a9b0-1234-4cde-8901-abcdef123456',
                email,
              },
            },
            error: null,
          }
        }),
        updateUserById: vi.fn(async () => {
          if (errorUpdateUserById) {
            return { data: { user: null }, error: errorUpdateUserById }
          }
          return { data: { user: {} }, error: null }
        }),
        deleteUser: vi.fn().mockResolvedValue({
          data: { user: {} },
          error: null,
        }),
      },
    },
    _inserciones: inserciones,
  }

  vi.mocked(adminClient.createAdminClient).mockReturnValue(
    supabaseMock as unknown as ReturnType<typeof adminClient.createAdminClient>
  )

  return supabaseMock
}

describe('personal.actions (registerPersonalAction)', () => {
  const datosValidos = {
    tipo_documento: 'CC',
    numero_documento: '1000000001',
    nombre: 'Carlos',
    apellidos: 'Gómez',
    fecha_nacimiento: '1995-04-12',
    genero: 'MASCULINO',
    pais_origen: 'Colombia',
    ciudad_origen: 'Pereira',
    email: 'carlos.gomez@siga.edu.co',
    rol: 'EDUCADOR',
  }

  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'http://localhost:3000')
  })

  it('rechaza la vinculación cuando los datos requeridos son inválidos o incompletos', async () => {
    const formData = new FormData()
    formData.append('email', 'correo-no-valido')
    formData.append('rol', 'ROL_NO_PERMITIDO')

    const result = await registerPersonalAction(formData)

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.fieldErrors).toBeDefined()
      expect(result.fieldErrors?.tipo_documento).toBeDefined()
      expect(result.fieldErrors?.numero_documento).toBeDefined()
      expect(result.fieldErrors?.nombre).toBeDefined()
      expect(result.fieldErrors?.apellidos).toBeDefined()
      expect(result.fieldErrors?.fecha_nacimiento).toBeDefined()
      expect(result.fieldErrors?.genero).toBeDefined()
      expect(result.fieldErrors?.pais_origen).toBeDefined()
      expect(result.fieldErrors?.email).toBeDefined()
      expect(result.fieldErrors?.rol).toBeDefined()
    }
  })

  it('rechaza la vinculación cuando el número de documento ya existe', async () => {
    mockSupabase({
      usuarios: [crearUsuarioFicticio({ numero_documento: datosValidos.numero_documento })],
    })

    const result = await registerPersonalAction(datosValidos)

    expect(result).toEqual({
      success: false,
      error: 'El número de documento ya se encuentra registrado.',
    })
  })

  it('rechaza la vinculación cuando el correo electrónico ya existe', async () => {
    mockSupabase({
      authEmails: [datosValidos.email],
    })

    const result = await registerPersonalAction(datosValidos)

    expect(result).toEqual({
      success: false,
      error: 'El correo electrónico ya se encuentra registrado.',
    })
  })

  it('envía invitación por correo y registra al colaborador en base de datos cuando los datos son válidos', async () => {
    const supabase = mockSupabase({
      usuarios: [],
      authEmails: [],
    })

    const result = await registerPersonalAction(datosValidos)

    expect(result).toEqual({
      success: true,
      data: { success: true },
    })

    // 1. Debe haber invitado al usuario con redirectTo al callback de activación
    expect(supabase.auth.admin.inviteUserByEmail).toHaveBeenCalledWith(
      'carlos.gomez@siga.edu.co',
      expect.objectContaining({
        redirectTo: expect.stringContaining('/auth/callback?next=/activar-cuenta'),
        data: {
          nombre: 'Carlos',
          apellidos: 'Gómez',
        },
      })
    )

    // 2. Debe haber asignado el rol, activo: true y primer_ingreso: true en app_metadata
    expect(supabase.auth.admin.updateUserById).toHaveBeenCalledWith(
      'e7f8a9b0-1234-4cde-8901-abcdef123456',
      {
        app_metadata: {
          rol: 'EDUCADOR',
          activo: true,
          primer_ingreso: true,
        },
      }
    )

    // 3. Debe haber insertado el registro en la tabla usuario
    expect(supabase._inserciones.usuario).toHaveLength(1)
    expect(supabase._inserciones.usuario[0]).toEqual(
      expect.objectContaining({
        id_usuario: 'e7f8a9b0-1234-4cde-8901-abcdef123456',
        tipo_documento: 'CC',
        numero_documento: '1000000001',
        nombre: 'Carlos',
        apellidos: 'Gómez',
        fecha_nacimiento: '1995-04-12',
        genero: 'MASCULINO',
        pais_origen: 'Colombia',
        ciudad_origen: 'Pereira',
      })
    )
  })

  it('elimina el usuario de auth si falla la asignación del rol en app_metadata', async () => {
    const supabase = mockSupabase({
      errorUpdateUserById: { message: 'Database error assigning role' },
    })

    const result = await registerPersonalAction(datosValidos)

    expect(result).toEqual({
      success: false,
      error: 'Error al asignar el rol del colaborador.',
    })
    expect(supabase.auth.admin.deleteUser).toHaveBeenCalledWith(
      'e7f8a9b0-1234-4cde-8901-abcdef123456'
    )
  })

  it('elimina el usuario de auth si falla la inserción del perfil en la tabla usuario', async () => {
    const supabase = mockSupabase({
      errorInsertUsuario: { message: 'Database constraint violation' },
    })

    const result = await registerPersonalAction(datosValidos)

    expect(result).toEqual({
      success: false,
      error: 'Error al registrar el perfil del colaborador en la base de datos.',
    })
    expect(supabase.auth.admin.deleteUser).toHaveBeenCalledWith(
      'e7f8a9b0-1234-4cde-8901-abcdef123456'
    )
  })

  it('propaga el error original de inserción incluso si la eliminación compensatoria en auth falla', async () => {
    const supabase = mockSupabase({
      errorInsertUsuario: { message: 'Database constraint violation' },
    })
    vi.mocked(supabase.auth.admin.deleteUser).mockRejectedValueOnce(
      new Error('Auth service network drop during rollback')
    )

    const result = await registerPersonalAction(datosValidos)

    expect(result).toEqual({
      success: false,
      error: 'Error al registrar el perfil del colaborador en la base de datos.',
    })
    expect(supabase.auth.admin.deleteUser).toHaveBeenCalledWith(
      'e7f8a9b0-1234-4cde-8901-abcdef123456'
    )
  })

  it('rechaza el registro cuando el usuario no está autenticado', async () => {
    mockSupabase({
      rolUsuarioActual: null,
    })

    const result = await registerPersonalAction(datosValidos)

    expect(result).toEqual({
      success: false,
      error: 'Sesión no válida o expirada.',
    })
  })

  it('rechaza el registro cuando el usuario autenticado no tiene rol SUPERADMINISTRADOR', async () => {
    mockSupabase({
      rolUsuarioActual: 'EDUCADOR',
    })

    const result = await registerPersonalAction(datosValidos)

    expect(result).toEqual({
      success: false,
      error: 'No tiene permisos para registrar personal interno.',
    })
  })

  it('permite el registro cuando el usuario autenticado tiene rol SUPERADMINISTRADOR', async () => {
    mockSupabase({
      rolUsuarioActual: 'SUPERADMINISTRADOR',
    })

    const result = await registerPersonalAction(datosValidos)

    expect(result).toEqual({
      success: true,
      data: { success: true },
    })
  })
})

describe('desactivarPersonalAction', () => {
  it('impide que un superadministrador desactive su propia cuenta de usuario', async () => {
    const superadminId = 'a1b2c3d4-e5f6-4a1b-8c2d-3e4f5a6b7c8d'
    mockSupabase({ idUsuarioActual: superadminId })

    const result = await desactivarPersonalAction({ idUsuario: superadminId })

    expect(result).toEqual({
      success: false,
      error: 'No puedes desactivar tu propia cuenta de usuario.',
    })
  })

  it('actualiza el estado de la cuenta a inactiva cuando el identificador es válido y corresponde a otro usuario', async () => {
    const superadminId = 'a1b2c3d4-e5f6-4a1b-8c2d-3e4f5a6b7c8d'
    const targetUserId = 'b2c3d4e5-f6a7-4b2c-9d3e-4f5a6b7c8d9e'

    const supabase = mockSupabase({ idUsuarioActual: superadminId })

    const result = await desactivarPersonalAction({ idUsuario: targetUserId })

    expect(result).toEqual({
      success: true,
      data: { success: true },
    })
    expect(supabase.auth.admin.updateUserById).toHaveBeenCalledWith(
      targetUserId,
      {
        app_metadata: {
          activo: false,
        },
      }
    )
    expect(supabase.from).toHaveBeenCalledWith('registro_auditoria')
    expect(supabase._inserciones.registro_auditoria).toContainEqual(
      expect.objectContaining({
        tabla_afectada: 'usuario',
        operacion: 'UPDATE',
        id_registro: targetUserId,
        datos_previos: { activo: true },
        datos_nuevos: { activo: false },
        id_autor: superadminId,
      })
    )
  })

  it('valida la entrada y rechaza identificadores con formato no válido', async () => {
    const result = await desactivarPersonalAction({ idUsuario: 'no-es-un-uuid' })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.fieldErrors).toBeDefined()
      expect(result.fieldErrors?.idUsuario).toBeDefined()
    }
  })

  it('rechaza la operación cuando el usuario no está autenticado', async () => {
    mockSupabase({
      rolUsuarioActual: null,
    })

    const result = await desactivarPersonalAction({
      idUsuario: 'b2c3d4e5-f6a7-4b2c-9d3e-4f5a6b7c8d9e',
    })

    expect(result).toEqual({
      success: false,
      error: 'Sesión no válida o expirada.',
    })
  })

  it('rechaza la operación cuando el usuario autenticado no tiene rol SUPERADMINISTRADOR', async () => {
    mockSupabase({
      rolUsuarioActual: 'EDUCADOR',
    })

    const result = await desactivarPersonalAction({
      idUsuario: 'b2c3d4e5-f6a7-4b2c-9d3e-4f5a6b7c8d9e',
    })

    expect(result).toEqual({
      success: false,
      error: 'No tiene permisos para desactivar personal interno.',
    })
  })
})

describe('listPersonalAction', () => {
  it('rechaza la consulta si el usuario no tiene rol de superadministrador', async () => {
    mockSupabase({
      rolUsuarioActual: 'EDUCADOR',
    })

    const result = await listPersonalAction({})

    expect(result).toEqual({
      success: false,
      error: 'No tiene permisos para consultar el personal interno.',
    })
  })

  it('retorna la lista de colaboradores con nombre completo, documento, email, rol, activo y metadatos de paginación por defecto', async () => {
    const colaboradoresMock: PersonalColaborador[] = [
      {
        id_usuario: '11111111-1111-4111-8111-111111111111',
        nombre_de_usuario: 'ana.perez',
        nombre: 'Ana María',
        apellidos: 'Pérez Gómez',
        tipo_documento: 'CC',
        numero_documento: '1088000001',
        email: 'ana.perez@lucytejada.edu.co',
        rol: 'ADMINISTRATIVO',
        activo: true,
      },
      {
        id_usuario: '22222222-2222-4222-8222-222222222222',
        nombre_de_usuario: 'carlos.mendoza',
        nombre: 'Carlos',
        apellidos: 'Mendoza Ríos',
        tipo_documento: 'CC',
        numero_documento: '1088000002',
        email: 'carlos.mendoza@lucytejada.edu.co',
        rol: 'EDUCADOR',
        activo: false,
      },
    ]

    mockSupabase({
      rolUsuarioActual: 'SUPERADMINISTRADOR',
      personalVista: colaboradoresMock,
      totalPersonal: 2,
    })

    const result = await listPersonalAction({})

    expect(result).toEqual({
      success: true,
      data: {
        items: colaboradoresMock,
        total: 2,
        pagina: 1,
        limite: 10,
        totalPaginas: 1,
      },
    })
  })

  it('retorna el bloque de colaboradores y cálculo de paginación según la página y límite solicitados', async () => {
    const colaboradoresMock: PersonalColaborador[] = Array.from({ length: 15 }, (_, i) => ({
      id_usuario: `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`,
      nombre_de_usuario: `colaborador${i + 1}`,
      nombre: `Colaborador ${i + 1}`,
      apellidos: `Apellido ${i + 1}`,
      tipo_documento: 'CC',
      numero_documento: `10880000${String(i + 1).padStart(2, '0')}`,
      email: `colaborador${i + 1}@lucytejada.edu.co`,
      rol: i % 2 === 0 ? 'EDUCADOR' : 'ADMINISTRATIVO',
      activo: true,
    }))

    mockSupabase({
      rolUsuarioActual: 'SUPERADMINISTRADOR',
      personalVista: colaboradoresMock,
      totalPersonal: 15,
    })

    const result = await listPersonalAction({ pagina: 2, limite: 10 })

    expect(result).toEqual({
      success: true,
      data: {
        items: colaboradoresMock.slice(10, 15),
        total: 15,
        pagina: 2,
        limite: 10,
        totalPaginas: 2,
      },
    })
  })

  it('retorna lista vacía y total 0 cuando no existen colaboradores registrados', async () => {
    mockSupabase({
      rolUsuarioActual: 'SUPERADMINISTRADOR',
      personalVista: [],
      totalPersonal: 0,
    })

    const result = await listPersonalAction({})

    expect(result).toEqual({
      success: true,
      data: {
        items: [],
        total: 0,
        pagina: 1,
        limite: 10,
        totalPaginas: 0,
      },
    })
  })
})
