import { describe, it, expect, vi, beforeEach } from 'vitest'
import { loginAction, activarPasswordAction } from './auth.actions'
import * as serverClient from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { UsuarioConMetadata } from '@/features/access/access.schemas'

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  redirect: vi.fn((url: string) => {
    const error = Object.assign(new Error('NEXT_REDIRECT'), {
      digest: `NEXT_REDIRECT;replace;${url};307;`,
    })
    throw error
  }),
}))

interface MockUsuarioAuth extends UsuarioConMetadata {
  id: string
}

function mockSupabase(estadoInicial: {
  errorAuth?: { message: string } | null
  usuarioAuth?: MockUsuarioAuth | null
  errorUpdateUser?: { message: string } | null
  errorRpc?: { message: string } | null
} = {}) {
  const errorAuth = estadoInicial.errorAuth ?? null
  const usuarioAuth =
    estadoInicial.usuarioAuth !== undefined
      ? estadoInicial.usuarioAuth
      : errorAuth
      ? null
      : { id: 'admin-1', app_metadata: { activo: true, rol: 'EDUCADOR', primer_ingreso: true } }

  const mockSignInWithPassword = vi.fn().mockImplementation(async () => {
    if (errorAuth) {
      return { data: { user: null, session: null }, error: errorAuth }
    }
    return { data: { user: usuarioAuth, session: {} }, error: null }
  })

  const mockGetUser = vi.fn().mockImplementation(async () => {
    if (!usuarioAuth) {
      return { data: { user: null }, error: { message: 'No session' } }
    }
    return { data: { user: usuarioAuth }, error: null }
  })

  const mockUpdateUser = vi.fn().mockImplementation(async () => {
    if (estadoInicial.errorUpdateUser) {
      return { data: { user: null }, error: estadoInicial.errorUpdateUser }
    }
    return { data: { user: usuarioAuth }, error: null }
  })

  const mockRpc = vi.fn().mockImplementation(async (fnName: string) => {
    if (estadoInicial.errorRpc) {
      return { data: null, error: estadoInicial.errorRpc }
    }
    return { data: null, error: null }
  })

  const mockSignOut = vi.fn().mockResolvedValue({ error: null })
  const mockFrom = vi.fn()

  const supabaseMock = {
    auth: {
      signInWithPassword: mockSignInWithPassword,
      getUser: mockGetUser,
      updateUser: mockUpdateUser,
      signOut: mockSignOut,
    },
    rpc: mockRpc,
    from: mockFrom,
  }

  vi.mocked(serverClient.createClient).mockResolvedValue(
    supabaseMock as unknown as Awaited<ReturnType<typeof serverClient.createClient>>
  )

  return supabaseMock
}

describe('loginAction', () => {
  const credencialesValidas = {
    email: 'superadmin@siga.edu.co',
    password: 'ValidPassword123!',
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('rechaza credenciales inválidas y retorna mensaje de error', async () => {
    const supabase = mockSupabase({
      errorAuth: { message: 'Invalid login credentials' },
    })

    const formData = new FormData()
    formData.append('email', 'admin@example.com')
    formData.append('password', 'wrongpassword')

    const result = await loginAction(formData)

    expect(result).toEqual({
      success: false,
      error: 'Credenciales inválidas. Por favor verifique sus datos.',
    })
    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'admin@example.com',
      password: 'wrongpassword',
    })
  })

  it('valida campos requeridos antes de intentar autenticar', async () => {
    const formData = new FormData()
    formData.append('email', 'correo-no-valido')
    formData.append('password', '')

    const result = await loginAction(formData)

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.fieldErrors).toBeDefined()
      expect(result.fieldErrors?.email).toBeDefined()
      expect(result.fieldErrors?.password).toBeDefined()
    }
  })

  it('autentica credenciales válidas y redirige al espacio principal', async () => {
    const supabase = mockSupabase({
      usuarioAuth: { id: 'admin-1', app_metadata: { activo: true } },
    })

    const formData = new FormData()
    formData.append('email', credencialesValidas.email)
    formData.append('password', credencialesValidas.password)

    await expect(loginAction(formData)).rejects.toThrow('NEXT_REDIRECT')

    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith(credencialesValidas)
    expect(redirect).toHaveBeenCalledWith('/')
  })

  it('rechaza el inicio de sesión y notifica si la cuenta de usuario se encuentra inactiva', async () => {
    const supabase = mockSupabase({
      usuarioAuth: { id: 'inactivo-123', app_metadata: { activo: false } },
    })

    const formData = new FormData()
    formData.append('email', 'inactivo@siga.edu.co')
    formData.append('password', 'ValidPassword123!')

    const result = await loginAction(formData)

    expect(result).toEqual({
      success: false,
      error: 'Su cuenta se encuentra inactiva. Por favor comuníquese con la administración.',
    })
    expect(supabase.auth.signOut).toHaveBeenCalled()
    expect(supabase.from).not.toHaveBeenCalled()
  })
})

describe('activarPasswordAction', () => {
  const contrasenaValida = {
    password: 'NuevaPassword123!',
    confirmacionPassword: 'NuevaPassword123!',
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('actualiza la contraseña del usuario, apaga el flag primer_ingreso y redirige al espacio correspondiente', async () => {
    const supabase = mockSupabase({
      usuarioAuth: {
        id: 'colaborador-1',
        app_metadata: { rol: 'EDUCADOR', activo: true, primer_ingreso: true },
      },
    })

    const formData = new FormData()
    formData.append('password', contrasenaValida.password)
    formData.append('confirmacionPassword', contrasenaValida.confirmacionPassword)

    await expect(activarPasswordAction(formData)).rejects.toThrow('NEXT_REDIRECT')

    // 1. Debe actualizar la contraseña mediante el cliente de sesión
    expect(supabase.auth.updateUser).toHaveBeenCalledWith({
      password: contrasenaValida.password,
    })

    // 2. Debe invocar la RPC segura para apagar el onboarding sin service_role
    expect(supabase.rpc).toHaveBeenCalledWith('completar_activacion_cuenta')

    // 3. Debe redirigir a / (o panel)
    expect(redirect).toHaveBeenCalledWith('/')
  })

  it('rechaza la acción con error de validación si la contraseña no cumple con los requisitos mínimos', async () => {
    mockSupabase()

    const formData = new FormData()
    formData.append('password', 'debil')
    formData.append('confirmacionPassword', 'debil')

    const result = await activarPasswordAction(formData)

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.fieldErrors?.password).toBeDefined()
    }
  })

  it('rechaza la acción con DomainError UNAUTHORIZED si no hay usuario autenticado en sesión', async () => {
    mockSupabase({ usuarioAuth: null })

    const formData = new FormData()
    formData.append('password', contrasenaValida.password)
    formData.append('confirmacionPassword', contrasenaValida.confirmacionPassword)

    const result = await activarPasswordAction(formData)

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error).toBeDefined()
    }
  })

  it('bloquea la acción con error de permisos si el usuario autenticado tiene un rol no autorizado (ej: ESTUDIANTE)', async () => {
    mockSupabase({
      usuarioAuth: { id: 'est-1', app_metadata: { rol: 'ESTUDIANTE', activo: true } },
    })

    const formData = new FormData()
    formData.append('password', contrasenaValida.password)
    formData.append('confirmacionPassword', contrasenaValida.confirmacionPassword)

    const result = await activarPasswordAction(formData)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error).toBe('No tiene permisos para realizar esta acción.')
    }
  })

  it('retorna error y no invoca la RPC si la actualización de contraseña en Supabase Auth falla', async () => {
    const supabase = mockSupabase({
      errorUpdateUser: { message: 'Database error updating password' },
    })

    const formData = new FormData()
    formData.append('password', contrasenaValida.password)
    formData.append('confirmacionPassword', contrasenaValida.confirmacionPassword)

    const result = await activarPasswordAction(formData)
    expect(result.success).toBe(false)
    expect(supabase.rpc).not.toHaveBeenCalled()
    expect(redirect).not.toHaveBeenCalled()
  })

  it('retorna error si la llamada RPC completar_activacion_cuenta falla', async () => {
    const supabase = mockSupabase({
      errorRpc: { message: 'RPC execution failed' },
    })

    const formData = new FormData()
    formData.append('password', contrasenaValida.password)
    formData.append('confirmacionPassword', contrasenaValida.confirmacionPassword)

    const result = await activarPasswordAction(formData)
    expect(result.success).toBe(false)
    expect(supabase.auth.updateUser).toHaveBeenCalled()
    expect(supabase.rpc).toHaveBeenCalledWith('completar_activacion_cuenta')
    expect(redirect).not.toHaveBeenCalled()
  })

  it('rechaza la acción si la confirmación de contraseña no coincide', async () => {
    mockSupabase()

    const formData = new FormData()
    formData.append('password', 'Valida123!@#')
    formData.append('confirmacionPassword', 'Distinta123!@#')

    const result = await activarPasswordAction(formData)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.fieldErrors?.confirmacionPassword).toBeDefined()
    }
  })
})
