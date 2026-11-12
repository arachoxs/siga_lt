import { describe, it, expect } from 'vitest'
import { activarPasswordSchema } from './auth.schemas'

describe('activarPasswordSchema', () => {
  it('rechaza contraseñas que no cumplen con los requisitos mínimos de seguridad (longitud, caracteres) o cuando la confirmación no coincide', () => {
    // 1. Menor a 8 caracteres
    const corta = activarPasswordSchema.safeParse({
      password: 'Ab1!',
      confirmacionPassword: 'Ab1!',
    })
    expect(corta.success).toBe(false)
    if (!corta.success) {
      expect(corta.error.issues.some((i) => i.message.includes('al menos 8 caracteres'))).toBe(true)
    }

    // 2. Sin minúsculas
    const sinMinuscula = activarPasswordSchema.safeParse({
      password: 'PASSWORD123!',
      confirmacionPassword: 'PASSWORD123!',
    })
    expect(sinMinuscula.success).toBe(false)
    if (!sinMinuscula.success) {
      expect(sinMinuscula.error.issues.some((i) => i.message.includes('letra minúscula'))).toBe(true)
    }

    // 3. Sin mayúsculas
    const sinMayuscula = activarPasswordSchema.safeParse({
      password: 'password123!',
      confirmacionPassword: 'password123!',
    })
    expect(sinMayuscula.success).toBe(false)
    if (!sinMayuscula.success) {
      expect(sinMayuscula.error.issues.some((i) => i.message.includes('letra mayúscula'))).toBe(true)
    }

    // 4. Sin número
    const sinNumero = activarPasswordSchema.safeParse({
      password: 'Password!',
      confirmacionPassword: 'Password!',
    })
    expect(sinNumero.success).toBe(false)
    if (!sinNumero.success) {
      expect(sinNumero.error.issues.some((i) => i.message.includes('número'))).toBe(true)
    }

    // 5. Sin símbolo / carácter especial
    const sinSimbolo = activarPasswordSchema.safeParse({
      password: 'Password123',
      confirmacionPassword: 'Password123',
    })
    expect(sinSimbolo.success).toBe(false)
    if (!sinSimbolo.success) {
      expect(
        sinSimbolo.error.issues.some(
          (i) => i.message.includes('carácter especial') || i.message.includes('símbolo')
        )
      ).toBe(true)
    }

    // 6. Confirmación no coincide
    const noCoincide = activarPasswordSchema.safeParse({
      password: 'Password123!',
      confirmacionPassword: 'Password123?',
    })
    expect(noCoincide.success).toBe(false)
    if (!noCoincide.success) {
      expect(noCoincide.error.issues.some((i) => i.message.includes('no coinciden'))).toBe(true)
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
