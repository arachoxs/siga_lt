import { describe, it, expect } from 'vitest'
import {
  validateProgramaField,
  validateProgramaFormClient,
  formatRequisitosEdad,
} from './programas-form.helpers'

describe('programas-form.helpers', () => {
  describe('validateProgramaField (validación en tiempo real)', () => {
    it.each(['', '  ', 'Ab', '  x  '])(
      'retorna error si el nombre es inválido ("%s")',
      (valor) => {
        const error = validateProgramaField({ name: 'nombre', value: valor })
        expect(error).not.toBeNull()
        expect(error?.[0]).toMatch(/caracteres/i)
      }
    )

    it('retorna null si el nombre es válido', () => {
      const error = validateProgramaField({
        name: 'nombre',
        value: 'Iniciación Musical',
      })
      expect(error).toBeNull()
    })

    it('retorna error si la descripción está vacía', () => {
      const error = validateProgramaField({ name: 'descripcion', value: '   ' })
      expect(error).not.toBeNull()
      expect(error?.[0]).toMatch(/descripción/i)
    })

    it.each(['0', '-5', '121', 'invalido'])(
      'retorna error si la edad_minima está fuera de rango ("%s")',
      (valor) => {
        const error = validateProgramaField({
          name: 'edad_minima',
          value: valor,
        })
        expect(error).not.toBeNull()
      }
    )

    it('retorna error en edad_maxima si es menor a edad_minima', () => {
      const error = validateProgramaField({
        name: 'edad_maxima',
        value: '5',
        currentValues: { edad_minima: '10' },
      })
      expect(error).not.toBeNull()
      expect(error?.[0]).toMatch(/menor a la edad mínima/i)
    })

    it('retorna null si el rango de edad es coherente', () => {
      const error = validateProgramaField({
        name: 'edad_maxima',
        value: '15',
        currentValues: { edad_minima: '10' },
      })
      expect(error).toBeNull()
    })

    it('acepta campos opcionales vacíos como válidos', () => {
      expect(
        validateProgramaField({ name: 'edad_minima', value: '' })
      ).toBeNull()
      expect(
        validateProgramaField({ name: 'edad_maxima', value: '' })
      ).toBeNull()
      expect(
        validateProgramaField({ name: 'requisitos_adicionales', value: '' })
      ).toBeNull()
    })
  })

  describe('validateProgramaFormClient', () => {
    it('retorna errores si el formulario contiene datos incompletos o inválidos', () => {
      const fd = new FormData()
      fd.append('nombre', 'A')
      fd.append('descripcion', '')

      const res = validateProgramaFormClient(fd)
      expect(res.errors).not.toBeNull()
      expect(res.errors?.nombre).toBeDefined()
      expect(res.errors?.descripcion).toBeDefined()
      expect(res.data).toBeNull()
    })

    it('retorna datos limpios si el formulario es válido', () => {
      const fd = new FormData()
      fd.append('nombre', 'Danza Folclórica')
      fd.append('descripcion', 'Iniciación al baile')
      fd.append('edad_minima', '6')
      fd.append('edad_maxima', '12')

      const res = validateProgramaFormClient(fd)
      expect(res.errors).toBeNull()
      expect(res.data).toMatchObject({
        nombre: 'Danza Folclórica',
        descripcion: 'Iniciación al baile',
        edad_minima: 6,
        edad_maxima: 12,
      })
    })
  })

  describe('formatRequisitosEdad', () => {
    it('formatea rangos de edad completos', () => {
      expect(formatRequisitosEdad(6, 12)).toBe('De 6 a 12 años')
    })

    it('formatea edades iguales', () => {
      expect(formatRequisitosEdad(7, 7)).toBe('Exclusivo para 7 años')
    })

    it('formatea solo edad mínima', () => {
      expect(formatRequisitosEdad(18, null)).toBe('A partir de 18 años')
    })

    it('formatea solo edad máxima', () => {
      expect(formatRequisitosEdad(null, 12)).toBe('Hasta 12 años')
    })

    it('formatea cuando ambas edades son nulas', () => {
      expect(formatRequisitosEdad(null, null)).toBe(
        'Sin restricción de edad (Todo público)'
      )
    })
  })
})
