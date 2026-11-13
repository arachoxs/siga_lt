import { describe, it, expect, vi } from 'vitest'
import { authService } from './auth.service'
import { DomainError } from '@/lib/errors'
import { type SupabaseClient, type User } from '@supabase/supabase-js'

interface MockSupabaseAuthOptions {
  user?: Partial<User> | null
  session?: Record<string, unknown> | null
  errorVerifyOtp?: { message: string } | null
}

function mockSupabase(options: MockSupabaseAuthOptions = {}) {
  const errorVerifyOtp = options.errorVerifyOtp ?? null
  const session = options.session !== undefined ? options.session : (errorVerifyOtp ? null : { access_token: 'jwt-valido' })
  const user = options.user !== undefined ? options.user : (errorVerifyOtp ? null : {
    id: 'usr-1',
    email: 'colaborador@siga.edu.co',
    app_metadata: { rol: 'EDUCADOR', activo: true, primer_ingreso: true },
  })

  const mockVerifyOtp = vi.fn().mockImplementation(async () => {
    if (errorVerifyOtp) {
      return { data: { session: null, user: null }, error: errorVerifyOtp }
    }
    return { data: { session, user }, error: null }
  })

  const mockSignOut = vi.fn().mockResolvedValue({ error: null })

  const client = {
    auth: {
      verifyOtp: mockVerifyOtp,
      signOut: mockSignOut,
    },
  } as unknown as SupabaseClient

  return {
    client,
    mockVerifyOtp,
    mockSignOut,
  }
}

describe('authService.verifyOtp', () => {
  it('verifica exitosamente el token_hash de invitación y retorna el usuario activo', async () => {
    const usuarioEsperado = {
      id: 'usr-invitado',
      email: 'nuevo@siga.edu.co',
      app_metadata: { rol: 'EDUCADOR', activo: true, primer_ingreso: true },
    } as unknown as User

    const { client, mockVerifyOtp } = mockSupabase({ user: usuarioEsperado })

    const user = await authService.verifyOtp(client, {
      token_hash: 'hash_valido_123',
      type: 'invite',
    })

    expect(user).toEqual(usuarioEsperado)
    expect(mockVerifyOtp).toHaveBeenCalledWith({
      token_hash: 'hash_valido_123',
      type: 'invite',
    })
  })

  it('lanza DomainError con INVALID_TOKEN si el token_hash es inválido o Supabase retorna error', async () => {
    const { client, mockVerifyOtp } = mockSupabase({
      errorVerifyOtp: { message: 'Token has expired or is invalid' },
    })

    try {
      await authService.verifyOtp(client, {
        token_hash: 'hash_expirado',
        type: 'invite',
      })
      expect.fail('Debería haber lanzado un DomainError')
    } catch (error) {
      expect(error).toBeInstanceOf(DomainError)
      if (error instanceof DomainError) {
        expect(error.code).toBe('INVALID_TOKEN')
      }
    }

    expect(mockVerifyOtp).toHaveBeenCalledWith({
      token_hash: 'hash_expirado',
      type: 'invite',
    })
  })

  it('lanza DomainError si token_hash está vacío o no es un string válido', async () => {
    const { client, mockVerifyOtp } = mockSupabase()

    await expect(
      authService.verifyOtp(client, { token_hash: '', type: 'invite' })
    ).rejects.toThrowError(DomainError)

    await expect(
      authService.verifyOtp(client, { token_hash: '   ', type: 'invite' })
    ).rejects.toThrowError(DomainError)

    expect(mockVerifyOtp).not.toHaveBeenCalled()
  })

  it('lanza DomainError con ACCOUNT_INACTIVE y cierra la sesión si el usuario está inactivo', async () => {
    const { client, mockSignOut } = mockSupabase({
      user: {
        id: 'usr-inactivo',
        app_metadata: { rol: 'EDUCADOR', activo: false },
      } as unknown as User,
    })

    try {
      await authService.verifyOtp(client, {
        token_hash: 'hash_inactivo',
        type: 'invite',
      })
      expect.fail('Debería haber lanzado DomainError')
    } catch (error) {
      expect(error).toBeInstanceOf(DomainError)
      if (error instanceof DomainError) {
        expect(error.code).toBe('ACCOUNT_INACTIVE')
      }
    }

    expect(mockSignOut).toHaveBeenCalled()
  })
})
