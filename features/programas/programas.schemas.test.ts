import { describe, it, expect } from 'vitest'
import { expectFieldError } from '@/test/zod-helper'
import {
  createProgramaSchema,
  normalizarNombrePrograma,
} from './programas.schemas'

describe('programas.schemas (validación de registro de programas formativos)', () => {
  const programaValido = {
    nombre: 'Iniciación Musical',
    descripcion: 'Taller práctico de iniciación al ritmo y solfeo',
    edad_minima: 6,
    edad_maxima: 12,
    requisitos_adicionales: 'Instrumento musical básico opcional',
  }

  describe('createProgramaSchema - casos válidos', () => {
    it('acepta un programa con todos los campos completos y válidos', () => {
      const result = createProgramaSchema.safeParse(programaValido)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.nombre).toBe('Iniciación Musical')
        expect(result.data.edad_minima).toBe(6)
        expect(result.data.edad_maxima).toBe(12)
      }
    })

    it('acepta un programa sin requisitos adicionales ni edades (opcionales)', () => {
      const result = createProgramaSchema.safeParse({
        nombre: 'Canto Libre',
        descripcion: 'Abierto a toda la comunidad',
      })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.edad_minima).toBeNull()
        expect(result.data.edad_maxima).toBeNull()
        expect(result.data.requisitos_adicionales).toBeNull()
      }
    })

    it('acepta solo edad mínima o solo edad máxima', () => {
      const soloMin = createProgramaSchema.safeParse({
        ...programaValido,
        edad_minima: 18,
        edad_maxima: null,
      })
      expect(soloMin.success).toBe(true)

      const soloMax = createProgramaSchema.safeParse({
        ...programaValido,
        edad_minima: null,
        edad_maxima: 5,
      })
      expect(soloMax.success).toBe(true)
    })

    it('acepta edades en límites exactos (1 y 120)', () => {
      const result = createProgramaSchema.safeParse({
        ...programaValido,
        edad_minima: 1,
        edad_maxima: 120,
      })
      expect(result.success).toBe(true)
    })

    it('acepta edad_minima igual a edad_maxima', () => {
      const result = createProgramaSchema.safeParse({
        ...programaValido,
        edad_minima: 7,
        edad_maxima: 7,
      })
      expect(result.success).toBe(true)
    })

    it('convierte strings numéricos provenientes de FormData a enteros', () => {
      const result = createProgramaSchema.safeParse({
        ...programaValido,
        edad_minima: '8',
        edad_maxima: '14',
      })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.edad_minima).toBe(8)
        expect(result.data.edad_maxima).toBe(14)
      }
    })

    it('convierte strings vacíos de FormData a null en campos opcionales', () => {
      const result = createProgramaSchema.safeParse({
        ...programaValido,
        edad_minima: '',
        edad_maxima: '',
        requisitos_adicionales: '',
      })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.edad_minima).toBeNull()
        expect(result.data.edad_maxima).toBeNull()
        expect(result.data.requisitos_adicionales).toBeNull()
      }
    })
  })

  describe('createProgramaSchema - validación de nombre', () => {
    it.each([
      { caso: 'vacío', valor: '' },
      { caso: 'solo espacios', valor: '    ' },
      { caso: 'menor a 3 caracteres efectivos', valor: '  Ab  ' },
    ])('rechaza nombre $caso', ({ valor }) => {
      expectFieldError(
        createProgramaSchema,
        { ...programaValido, nombre: valor },
        'nombre'
      )
    })

    it('rechaza nombre que excede los 150 caracteres', () => {
      expectFieldError(
        createProgramaSchema,
        { ...programaValido, nombre: 'A'.repeat(151) },
        'nombre'
      )
    })
  })

  describe('createProgramaSchema - validación de descripción', () => {
    it.each([
      { caso: 'vacía', valor: '' },
      { caso: 'solo espacios', valor: '   ' },
    ])('rechaza descripción $caso', ({ valor }) => {
      expectFieldError(
        createProgramaSchema,
        { ...programaValido, descripcion: valor },
        'descripcion'
      )
    })
  })

  describe('createProgramaSchema - validación de edades', () => {
    it.each([
      { campo: 'edad_minima', valor: 0 },
      { campo: 'edad_minima', valor: -1 },
      { campo: 'edad_minima', valor: 121 },
      { campo: 'edad_minima', valor: 5.5 },
      { campo: 'edad_minima', valor: 'invalido' },
      { campo: 'edad_maxima', valor: 0 },
      { campo: 'edad_maxima', valor: -2 },
      { campo: 'edad_maxima', valor: 121 },
      { campo: 'edad_maxima', valor: 15.8 },
      { campo: 'edad_maxima', valor: 'invalido' },
    ])('rechaza $campo fuera de rango o inválido ($valor)', ({ campo, valor }) => {
      expectFieldError(
        createProgramaSchema,
        { ...programaValido, [campo]: valor },
        campo
      )
    })

    it('rechaza si edad_maxima es estrictamente menor a edad_minima', () => {
      expectFieldError(
        createProgramaSchema,
        { ...programaValido, edad_minima: 15, edad_maxima: 8 },
        'edad_maxima'
      )
    })
  })

  describe('normalizarNombrePrograma (isomórfico)', () => {
    it('elimina espacios en extremos y colapsa múltiples espacios internos a uno solo', () => {
      expect(normalizarNombrePrograma('   Danza     Contemporánea   ')).toBe('danza contemporanea')
    })

    it('convierte a minúsculas y retira acentos y diéresis vocálicas', () => {
      expect(normalizarNombrePrograma('Lingüística Aplicada y TEATRO')).toBe('linguistica aplicada y teatro')
    })

    it('preserva la letra ñ tanto en mayúscula como en minúscula', () => {
      expect(normalizarNombrePrograma('Diseño Gráfico Infantil')).toBe('diseño grafico infantil')
      expect(normalizarNombrePrograma('Artes del AÑO Nuevo')).toBe('artes del año nuevo')
    })
  })
})
