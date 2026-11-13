import { describe, it, expect } from 'vitest'
import { activarPasswordSchema, authCallbackSchema } from './auth.schemas'

describe('activarPasswordSchema', () => {
  it('rechaza contraseñas que no cumplen con los requisitos mínimos de seguridad (longitud, caracteres) o cuando la confirmación no coincide', () => {
    // 1. Menor a 8 caracteres
    const corta = activarPasswordSchema.safeParse({
      password: 'Ab1!',
      confirmacionPassword: 'Ab1!',
    })
    expect(corta.success).toBe(false)
    if (!corta.success) {
      expect(corta.error.issues.some((i) => i.path.includes('password'))).toBe(true)
    }

    // 2. Sin minúsculas
    const sinMinuscula = activarPasswordSchema.safeParse({
      password: 'PASSWORD123!',
      confirmacionPassword: 'PASSWORD123!',
    })
    expect(sinMinuscula.success).toBe(false)
    if (!sinMinuscula.success) {
      expect(sinMinuscula.error.issues.some((i) => i.path.includes('password'))).toBe(true)
    }

    // 3. Sin mayúsculas
    const sinMayuscula = activarPasswordSchema.safeParse({
      password: 'password123!',
      confirmacionPassword: 'password123!',
    })
    expect(sinMayuscula.success).toBe(false)
    if (!sinMayuscula.success) {
      expect(sinMayuscula.error.issues.some((i) => i.path.includes('password'))).toBe(true)
    }

    // 4. Sin número
    const sinNumero = activarPasswordSchema.safeParse({
      password: 'Password!',
      confirmacionPassword: 'Password!',
    })
    expect(sinNumero.success).toBe(false)
    if (!sinNumero.success) {
      expect(sinNumero.error.issues.some((i) => i.path.includes('password'))).toBe(true)
    }

    // 5. Sin símbolo / carácter especial
    const sinSimbolo = activarPasswordSchema.safeParse({
      password: 'Password123',
      confirmacionPassword: 'Password123',
    })
    expect(sinSimbolo.success).toBe(false)
    if (!sinSimbolo.success) {
      expect(sinSimbolo.error.issues.some((i) => i.path.includes('password'))).toBe(true)
    }

    // 6. Confirmación no coincide
    const noCoincide = activarPasswordSchema.safeParse({
      password: 'Password123!',
      confirmacionPassword: 'Password123?',
    })
    expect(noCoincide.success).toBe(false)
    if (!noCoincide.success) {
      expect(noCoincide.error.issues.some((i) => i.path.includes('confirmacionPassword'))).toBe(true)
    }
  })

  it('acepta contraseñas válidas que cumplen la política de seguridad y confirmación idéntica', () => {
    const valida = activarPasswordSchema.safeParse({
      password: 'MiContrasenaSegura2026@',
      confirmacionPassword: 'MiContrasenaSegura2026@',
    })

    expect(valida.success).toBe(true)
    if (valida.success) {
      expect(valida.data.password).toBe('MiContrasenaSegura2026@')
      expect(valida.data.confirmacionPassword).toBe('MiContrasenaSegura2026@')
    }
  })
})

describe('authCallbackSchema', () => {
  it('valida exitosamente parámetros correctos de callback para invitaciones', () => {
    const result = authCallbackSchema.safeParse({
      token_hash: 'hash_seguro_12345',
      type: 'invite',
    })

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.token_hash).toBe('hash_seguro_12345')
      expect(result.data.type).toBe('invite')
    }
  })

  it('rechaza si token_hash está ausente o vacío', () => {
    const sinToken = authCallbackSchema.safeParse({
      token_hash: '   ',
      type: 'invite',
    })
    expect(sinToken.success).toBe(false)
  })

  it('rechaza si el type no pertenece a los tipos de OTP soportados', () => {
    const tipoInvalido = authCallbackSchema.safeParse({
      token_hash: 'hash_seguro_12345',
      type: 'invalido_oauth',
    })
    expect(tipoInvalido.success).toBe(false)
  })
})
