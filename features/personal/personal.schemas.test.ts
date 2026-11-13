import { describe, it } from 'vitest'
import { expectFieldError } from '@/test/zod-helper'
import { registerPersonalSchema } from './personal.schemas'

describe('personal.schemas (reglas laborales de vinculación)', () => {
  const colaboradorValido = {
    tipo_documento: 'CC',
    numero_documento: '1000000001',
    nombre: 'Carlos',
    apellidos: 'Gómez',
    fecha_nacimiento: '1995-04-12',
    genero: 'MASCULINO',
    pais_origen: 'Colombia',
    ciudad_origen: 'Pereira',
    email: 'carlos.gomez@lucytejada.app',
    rol: 'EDUCADOR',
  }

  function fechaHaceAnios(anios: number) {
    const hoy = new Date()
    return new Date(hoy.getFullYear() - anios, hoy.getMonth(), hoy.getDate())
      .toISOString()
      .split('T')[0]
  }

  it.each([
    { caso: 'menor de 18 años', anios: 17 },
    { caso: 'mayor de 100 años', anios: 101 },
  ])('rechaza vinculación si el colaborador es $caso', ({ anios }) => {
    expectFieldError(
      registerPersonalSchema,
      { ...colaboradorValido, fecha_nacimiento: fechaHaceAnios(anios) },
      'fecha_nacimiento'
    )
  })

  it.each(['TI', 'RC'])(
    'rechaza documento exclusivo de menores de edad (%s) para personal',
    (tipo_documento) => {
      expectFieldError(
        registerPersonalSchema,
        { ...colaboradorValido, tipo_documento },
        'tipo_documento'
      )
    }
  )
})
