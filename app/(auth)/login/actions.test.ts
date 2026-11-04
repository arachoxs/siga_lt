import { describe, it, expect, vi, beforeEach } from 'vitest'
import { loginAction } from './actions'
import * as serverClient from '@/lib/server'

vi.mock('@/lib/server', () => ({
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
})
