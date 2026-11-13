import { describe, it, expect } from 'vitest'
import { expectFieldError } from '@/test/zod-helper'
import { activarPasswordSchema, authCallbackSchema } from './auth.schemas'

describe('activarPasswordSchema', () => {
  it.each([
    { caso: 'menor a 8 caracteres', password: 'Ab1!', confirmacionPassword: 'Ab1!', campo: 'password' },
    { caso: 'sin minúsculas', password: 'PASSWORD123!', confirmacionPassword: 'PASSWORD123!', campo: 'password' },
    { caso: 'sin mayúsculas', password: 'password123!', confirmacionPassword: 'password123!', campo: 'password' },
    { caso: 'sin número', password: 'Password!', confirmacionPassword: 'Password!', campo: 'password' },
    { caso: 'sin símbolo', password: 'Password123', confirmacionPassword: 'Password123', campo: 'password' },
    {
      caso: 'confirmación distinta',
      password: 'Password123!',
      confirmacionPassword: 'Password123?',
      campo: 'confirmacionPassword',
    },
  ])('rechaza contraseña $caso', ({ password, confirmacionPassword, campo }) => {
    expectFieldError(activarPasswordSchema, { password, confirmacionPassword }, campo)
  })

  it('acepta contraseñas válidas que cumplen la política de seguridad y confirmación idéntica', () => {
    expect(
      activarPasswordSchema.parse({
        password: 'MiContrasenaSegura2026@',
        confirmacionPassword: 'MiContrasenaSegura2026@',
      })
    ).toEqual({
      password: 'MiContrasenaSegura2026@',
      confirmacionPassword: 'MiContrasenaSegura2026@',
    })
  })
})

describe('authCallbackSchema', () => {
  it('valida exitosamente parámetros correctos de callback para invitaciones', () => {
    expect(
      authCallbackSchema.parse({
        token_hash: 'hash_seguro_12345',
        type: 'invite',
      })
    ).toEqual({
      token_hash: 'hash_seguro_12345',
      type: 'invite',
    })
  })

  it.each([
    { caso: 'token_hash vacío', input: { token_hash: '   ', type: 'invite' } },
    { caso: 'type OTP no soportado', input: { token_hash: 'hash_seguro_12345', type: 'invalido_oauth' } },
  ])('rechaza callback con $caso', ({ input }) => {
    expect(authCallbackSchema.safeParse(input).success).toBe(false)
  })
})
