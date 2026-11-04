import { describe, it, expect, vi, beforeEach } from 'vitest'
import { loginAction } from './auth.actions'
import * as serverClient from '@/lib/supabase/server'

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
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
    } as any)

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
})
