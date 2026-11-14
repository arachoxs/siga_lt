import { describe, it, expect } from 'vitest'
import { expectFieldError } from '@/test/zod-helper'
import { perfilBaseSchema } from './usuario.schemas'

describe('usuario.schemas (perfilBaseSchema)', () => {
  const perfilValido = {
    tipo_documento: 'CC',
    numero_documento: '1000000001',
    nombre: 'Carlos',
    apellidos: 'Gómez',
    fecha_nacimiento: '1995-04-12',
    genero: 'MASCULINO',
    pais_origen: 'Colombia',
    ciudad_origen: 'Pereira',
    email: 'carlos.gomez@siga.edu.co',
  }

  it('valida un perfil de usuario con datos correctos', () => {
    expect(perfilBaseSchema.safeParse(perfilValido).success).toBe(true)
  })

  it.each([
    { campo: 'tipo_documento', valor: 'DOCUMENTO_INVALIDO', caso: 'enum no permitido' },
    { campo: 'genero', valor: 'GENERO_NO_VALIDO', caso: 'enum no permitido' },
    { campo: 'pais_origen', valor: 'PaisInventado999', caso: 'país fuera de catálogo' },
    { campo: 'ciudad_origen', valor: '', caso: 'ciudad vacía en Colombia' },
    { campo: 'ciudad_origen', valor: 'CiudadQueNoExisteEnColombia', caso: 'ciudad inexistente en Colombia' },
    { campo: 'numero_documento', valor: '', caso: 'vacío' },
    { campo: 'numero_documento', valor: '1234', caso: 'menor a 5 caracteres' },
    { campo: 'numero_documento', valor: '1234567890123456', caso: 'mayor a 15 caracteres' },
    { campo: 'numero_documento', valor: '1000<script>', caso: 'caracteres no permitidos' },
    { campo: 'nombre', valor: '   ', caso: 'vacío' },
    { campo: 'nombre', valor: 'A'.repeat(101), caso: 'mayor a 100 caracteres' },
    { campo: 'apellidos', valor: '', caso: 'vacíos' },
    { campo: 'apellidos', valor: 'B'.repeat(101), caso: 'mayores a 100 caracteres' },
    { campo: 'fecha_nacimiento', valor: '12/04/1995', caso: 'formato no AAAA-MM-DD' },
    { campo: 'fecha_nacimiento', valor: '1995-02-31', caso: 'fecha inexistente' },
    { campo: 'fecha_nacimiento', valor: '2099-01-01', caso: 'fecha futura' },
    { campo: 'email', valor: '', caso: 'vacío' },
    { campo: 'email', valor: 'correo-invalido-sin-arroba', caso: 'formato inválido' },
    { campo: 'email', valor: `${'a'.repeat(250)}@siga.edu.co`, caso: 'mayor a 255 caracteres' },
  ])('rechaza $campo cuando es $caso', ({ campo, valor }) => {
    expectFieldError(perfilBaseSchema, { ...perfilValido, [campo]: valor }, campo)
  })

  it('permite ciudad_origen ausente o nula cuando pais_origen es extranjero', () => {
    expect(
      perfilBaseSchema.safeParse({
        ...perfilValido,
        tipo_documento: 'CE',
        pais_origen: 'España',
        ciudad_origen: null,
      }).success
    ).toBe(true)

    const sinCiudad = Object.fromEntries(
      Object.entries(perfilValido).filter(([key]) => key !== 'ciudad_origen')
    )
    expect(
      perfilBaseSchema.safeParse({
        ...sinCiudad,
        tipo_documento: 'PASAPORTE',
        pais_origen: 'Francia',
      }).success
    ).toBe(true)
  })
})
