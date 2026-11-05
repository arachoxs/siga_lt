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

describe('loginAction', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('rechaza credenciales inválidas y retorna mensaje de error', async () => {
    const mockSignInWithPassword = vi.fn().mockResolvedValue({
      data: { user: null, session: null },
      error: { message: 'Invalid login credentials' },
    })

    vi.mocked(serverClient.createClient).mockResolvedValue({
      auth: {
        signInWithPassword: mockSignInWithPassword,
      },
    } as unknown as Awaited<ReturnType<typeof serverClient.createClient>>)

    const formData = new FormData()
    formData.append('email', 'admin@example.com')
    formData.append('password', 'wrongpassword')

    const result = await loginAction(formData)

    expect(result).toEqual({
      success: false,
      error: 'Credenciales inválidas. Por favor verifique sus datos.',
    })
    expect(mockSignInWithPassword).toHaveBeenCalledWith({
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
    const mockSignInWithPassword = vi.fn().mockResolvedValue({
      data: { user: { id: 'admin-1' }, session: {} },
      error: null,
    })

    vi.mocked(serverClient.createClient).mockResolvedValue({
      auth: {
        signInWithPassword: mockSignInWithPassword,
      },
    } as unknown as Awaited<ReturnType<typeof serverClient.createClient>>)

    const formData = new FormData()
    formData.append('email', 'superadmin@siga.edu.co')
    formData.append('password', 'ValidPassword123!')

    await expect(loginAction(formData)).rejects.toThrow('NEXT_REDIRECT')

    expect(mockSignInWithPassword).toHaveBeenCalledWith({
      email: 'superadmin@siga.edu.co',
      password: 'ValidPassword123!',
    })
    expect(redirect).toHaveBeenCalledWith('/')
  })
})
