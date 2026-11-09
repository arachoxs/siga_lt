import { describe, it, expect, vi, beforeEach } from 'vitest'
import { loginAction } from './auth.actions'
import * as serverClient from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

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

interface UsuarioFilaBD {
  id_usuario: string
  activo: boolean
}

function mockSupabase(estadoInicial: {
  usuario?: UsuarioFilaBD | null
  errorAuth?: { message: string } | null
  usuarioAuth?: { id: string } | null
} = {}) {
  const errorAuth = estadoInicial.errorAuth ?? null
  const usuarioAuth =
    estadoInicial.usuarioAuth !== undefined
      ? estadoInicial.usuarioAuth
      : errorAuth
      ? null
      : { id: 'admin-1' }

  const usuarioBD =
    estadoInicial.usuario !== undefined
      ? estadoInicial.usuario
      : { id_usuario: usuarioAuth?.id ?? 'admin-1', activo: true }

  const mockSignInWithPassword = vi.fn().mockImplementation(async () => {
    if (errorAuth) {
      return { data: { user: null, session: null }, error: errorAuth }
    }
    return { data: { user: usuarioAuth, session: {} }, error: null }
  })

  const mockSignOut = vi.fn().mockResolvedValue({ error: null })

  const mockSingle = vi.fn().mockImplementation(async () => {
    return { data: usuarioBD, error: null }
  })
  const mockEq = vi.fn().mockReturnValue({ single: mockSingle })
  const mockSelect = vi.fn().mockReturnValue({ eq: mockEq })
  const mockFrom = vi.fn().mockReturnValue({ select: mockSelect })

  const supabaseMock = {
    auth: {
      signInWithPassword: mockSignInWithPassword,
      signOut: mockSignOut,
    },
    from: mockFrom,
    _mockSingle: mockSingle,
    _mockEq: mockEq,
    _mockSelect: mockSelect,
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
      usuarioAuth: { id: 'admin-1' },
      usuario: { id_usuario: 'admin-1', activo: true },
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
      usuarioAuth: { id: 'inactivo-123' },
      usuario: { id_usuario: 'inactivo-123', activo: false },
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
  })
})
