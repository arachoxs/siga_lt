import { describe, it, expect } from 'vitest'
import { createFakeSupabase } from '@/test/supabase-fake'
import { DomainError } from '@/lib/errors'
import { authService } from './auth.service'

describe('authService.verifyOtp', () => {
  it('verifica exitosamente el token_hash de invitación y retorna el usuario activo', async () => {
    const fake = createFakeSupabase({
      authUsers: [
        {
          id: 'usr-invitado',
          email: 'nuevo@siga.edu.co',
          otpToken: 'hash_valido_123',
          rol: 'EDUCADOR',
          activo: true,
          primer_ingreso: true,
        },
      ],
    })

    const user = await authService.verifyOtp(fake.client, {
      token_hash: 'hash_valido_123',
      type: 'invite',
    })

    expect(user.id).toBe('usr-invitado')
    expect(user.email).toBe('nuevo@siga.edu.co')
    expect(user.app_metadata).toMatchObject({
      rol: 'EDUCADOR',
      activo: true,
      primer_ingreso: true,
    })
  })

  it('lanza DomainError con INVALID_TOKEN si el token_hash es inválido o expirado', async () => {
    const fake = createFakeSupabase({
      authUsers: [{ id: 'usr-1', otpToken: 'hash_valido' }],
    })

    await expect(
      authService.verifyOtp(fake.client, { token_hash: 'hash_expirado', type: 'invite' })
    ).rejects.toMatchObject({
      name: DomainError.name,
      code: 'INVALID_TOKEN',
    })

    const { data } = await fake.client.auth.getUser()
    expect(data.user).toBeNull()
  })

  it('lanza DomainError con INVALID_TOKEN si token_hash está vacío o en blanco', async () => {
    const fake = createFakeSupabase({
      authUsers: [{ id: 'usr-1', otpToken: '' }],
    })

    await expect(
      authService.verifyOtp(fake.client, { token_hash: '', type: 'invite' })
    ).rejects.toMatchObject({
      name: DomainError.name,
      code: 'INVALID_TOKEN',
    })

    await expect(
      authService.verifyOtp(fake.client, { token_hash: '   ', type: 'invite' })
    ).rejects.toMatchObject({
      name: DomainError.name,
      code: 'INVALID_TOKEN',
    })

    const { data } = await fake.client.auth.getUser()
    expect(data.user).toBeNull()
  })

  it('lanza DomainError con ACCOUNT_INACTIVE y cierra la sesión si el usuario está inactivo', async () => {
    const fake = createFakeSupabase({
      authUsers: [
        {
          id: 'usr-inactivo',
          otpToken: 'hash_inactivo',
          rol: 'EDUCADOR',
          activo: false,
        },
      ],
    })

    await expect(
      authService.verifyOtp(fake.client, { token_hash: 'hash_inactivo', type: 'invite' })
    ).rejects.toMatchObject({
      name: DomainError.name,
      code: 'ACCOUNT_INACTIVE',
    })

    const { data } = await fake.client.auth.getUser()
    expect(data.user).toBeNull()
  })
})
