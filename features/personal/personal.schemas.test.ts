import { describe, it, expect } from 'vitest'
import { registerPersonalSchema } from './personal.schemas'

describe('personal.schemas (reglas laborales de vinculación)', () => {
  const colaboradorValido = {
    tipo_documento: 'CC',
    numero_documento: '1000000001',
    nombre: 'Carlos',
    apellidos: 'Gómez',
    fecha_nacimiento: '1995-04-12', // 31 años
    genero: 'MASCULINO',
    pais_origen: 'Colombia',
    ciudad_origen: 'Pereira',
    email: 'carlos.gomez@lucytejada.app',
    rol: 'EDUCADOR',
  }

  it('rechaza vinculación si el colaborador es menor de 18 años o mayor de 100 años', () => {
    // 1. Menor de 18 años (ejemplo: nacido hace 17 años)
    const hoy = new Date()
    const hace17Anios = new Date(hoy.getFullYear() - 17, hoy.getMonth(), hoy.getDate())
      .toISOString()
      .split('T')[0]

    const menorEdad = registerPersonalSchema.safeParse({
      ...colaboradorValido,
      fecha_nacimiento: hace17Anios,
    })
    expect(menorEdad.success).toBe(false)
    if (!menorEdad.success) {
      expect(menorEdad.error.flatten().fieldErrors.fecha_nacimiento).toBeDefined()
    }

    // 2. Mayor de 100 años (ejemplo: nacido hace 101 años)
    const hace101Anios = new Date(hoy.getFullYear() - 101, hoy.getMonth(), hoy.getDate())
      .toISOString()
      .split('T')[0]

    const mayor100 = registerPersonalSchema.safeParse({
      ...colaboradorValido,
      fecha_nacimiento: hace101Anios,
    })
    expect(mayor100.success).toBe(false)
    if (!mayor100.success) {
      expect(mayor100.error.flatten().fieldErrors.fecha_nacimiento).toBeDefined()
    }
  })

  it('rechaza documentos exclusivos de menores de edad (TI, RC) para personal', () => {
    // Tarjeta de Identidad (TI)
    const conTI = registerPersonalSchema.safeParse({
      ...colaboradorValido,
      tipo_documento: 'TI',
    })
    expect(conTI.success).toBe(false)
    if (!conTI.success) {
      expect(conTI.error.flatten().fieldErrors.tipo_documento).toBeDefined()
    }

    // Registro Civil (RC)
    const conRC = registerPersonalSchema.safeParse({
      ...colaboradorValido,
      tipo_documento: 'RC',
    })
    expect(conRC.success).toBe(false)
    if (!conRC.success) {
      expect(conRC.error.flatten().fieldErrors.tipo_documento).toBeDefined()
    }
  })
})
