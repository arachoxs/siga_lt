import { describe, it, expect, vi } from 'vitest'
import { authService } from './auth.service'
import { DomainError } from '@/lib/errors'
import { type SupabaseClient } from '@supabase/supabase-js'

describe('authService.exchangeCodeForSession', () => {
  it('intercambia exitosamente el código de autorización temporal por una sesión activa', async () => {
    const mockExchange = vi.fn().mockResolvedValue({
      data: {
        session: { access_token: 'jwt-valido' },
        user: { id: 'usr-1', email: 'colaborador@siga.edu.co' },
      },
      error: null,
    })

    const supabase = {
      auth: {
        exchangeCodeForSession: mockExchange,
      },
    } as unknown as SupabaseClient

    await expect(
      authService.exchangeCodeForSession(supabase, 'codigo_valido_123')
    ).resolves.not.toThrow()

    expect(mockExchange).toHaveBeenCalledWith('codigo_valido_123')
  })

  it('lanza DomainError con código INVALID_TOKEN si el código es inválido, expiró o Supabase retorna error', async () => {
    const mockExchange = vi.fn().mockResolvedValue({
      data: { session: null, user: null },
      error: { message: 'Invalid or expired PKCE code' },
    })

    const supabase = {
      auth: {
        exchangeCodeForSession: mockExchange,
      },
    } as unknown as SupabaseClient

    try {
      await authService.exchangeCodeForSession(supabase, 'codigo_expirado_456')
      expect.fail('Debería haber lanzado un DomainError')
    } catch (error) {
      expect(error).toBeInstanceOf(DomainError)
      if (error instanceof DomainError) {
        expect(error.code).toBe('INVALID_TOKEN')
      }
    }

    expect(mockExchange).toHaveBeenCalledWith('codigo_expirado_456')
  })

  it('lanza DomainError si el código está vacío o no es un string válido', async () => {
    const mockExchange = vi.fn()
    const supabase = {
      auth: {
        exchangeCodeForSession: mockExchange,
      },
    } as unknown as SupabaseClient

    await expect(
      authService.exchangeCodeForSession(supabase, '')
    ).rejects.toThrowError(DomainError)

    expect(mockExchange).not.toHaveBeenCalled()
  })
})
