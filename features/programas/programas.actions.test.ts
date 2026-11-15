import { describe, it, expect } from 'vitest'
import { setupActionTest } from '@/test/action-harness'
import { createProgramaAction } from './programas.actions'

function toFormData(data: Record<string, string | number | null | undefined>): FormData {
  const formData = new FormData()
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined && value !== null) {
      formData.append(key, String(value))
    }
  }
  return formData
}

describe('createProgramaAction', () => {
  const programaValido = {
    nombre: 'Iniciación Musical',
    descripcion: 'Fundamentos de solfeo y percusión',
    edad_minima: 6,
    edad_maxima: 12,
    requisitos_adicionales: 'Cuaderno pentagramado',
  }

  describe('Control de acceso y roles (RBAC)', () => {
    it('rechaza el registro si no existe una sesión activa', async () => {
      setupActionTest({ session: null })

      const res = await createProgramaAction(toFormData(programaValido))

      expect(res.success).toBe(false)
      if (!res.success) {
        expect(res.error).toMatch(/sesión/i)
      }
    })

    it.each(['EDUCADOR', 'ESTUDIANTE', 'ROL_NO_AUTORIZADO', null])(
      'rechaza la acción si el rol autenticado (%s) no tiene permisos',
      async (rol) => {
        setupActionTest({ session: { rol } })

        const res = await createProgramaAction(toFormData(programaValido))

        expect(res.success).toBe(false)
        if (!res.success) {
          expect(res.error).toMatch(/permisos/i)
        }
      }
    )

    it.each(['ADMINISTRATIVO', 'SUPERADMINISTRADOR'] as const)(
      'autoriza y ejecuta exitosamente la acción para el rol %s',
      async (rol) => {
        const fake = setupActionTest({ session: { rol } })

        const res = await createProgramaAction({
          ...programaValido,
          nombre: `Programa para ${rol}`,
        })

        expect(res).toEqual({
          success: true,
          data: fake.db.programa_academico[0],
        })
        expect(fake.db.programa_academico).toHaveLength(1)
      }
    )
  })

  describe('Validación y manejo de errores de entrada', () => {
    it('rechaza datos inválidos enviados por FormData y retorna fieldErrors específicos', async () => {
      setupActionTest({ session: { rol: 'ADMINISTRATIVO' } })

      const formData = new FormData()
      formData.append('nombre', 'Ab') // Menor a 3 caracteres
      formData.append('descripcion', '') // Vacía
      formData.append('edad_minima', '15')
      formData.append('edad_maxima', '8') // Menor a la mínima

      const res = await createProgramaAction(formData)

      expect(res.success).toBe(false)
      if (!res.success) {
        expect(res.fieldErrors).toBeDefined()
        expect(res.fieldErrors?.nombre).toBeDefined()
        expect(res.fieldErrors?.descripcion).toBeDefined()
        expect(res.fieldErrors?.edad_maxima).toBeDefined()
      }
    })
  })

  describe('Camino feliz y soporte de formatos de entrada', () => {
    it('registra exitosamente un programa desde FormData completo y retorna la entidad persistida', async () => {
      const fake = setupActionTest({ session: { rol: 'ADMINISTRATIVO' } })

      const res = await createProgramaAction(toFormData(programaValido))

      expect(res).toEqual({
        success: true,
        data: fake.db.programa_academico[0],
      })
      expect(fake.db.programa_academico).toHaveLength(1)
      expect(fake.db.programa_academico[0]).toMatchObject({
        nombre: 'Iniciación Musical',
        descripcion: 'Fundamentos de solfeo y percusión',
        edad_minima: 6,
        edad_maxima: 12,
        requisitos_adicionales: 'Cuaderno pentagramado',
      })
    })

    it('procesa correctamente campos opcionales vacíos ("") desde FormData persistiendo null', async () => {
      const fake = setupActionTest({ session: { rol: 'ADMINISTRATIVO' } })

      const formData = new FormData()
      formData.append('nombre', 'Teatro Comunitario')
      formData.append('descripcion', 'Abierto a la comunidad')
      formData.append('edad_minima', '') // String vacío de input no llenado
      formData.append('edad_maxima', '')
      formData.append('requisitos_adicionales', '')

      const res = await createProgramaAction(formData)

      expect(res).toEqual({
        success: true,
        data: fake.db.programa_academico[0],
      })
      expect(fake.db.programa_academico[0].edad_minima).toBeNull()
      expect(fake.db.programa_academico[0].edad_maxima).toBeNull()
      expect(fake.db.programa_academico[0].requisitos_adicionales).toBeNull()
    })

    it('soporta la invocación con un objeto JavaScript plano', async () => {
      const fake = setupActionTest({ session: { rol: 'SUPERADMINISTRADOR' } })

      const res = await createProgramaAction({
        nombre: 'Pintura al Óleo',
        descripcion: 'Taller de artes plásticas',
      })

      expect(res).toEqual({
        success: true,
        data: fake.db.programa_academico[0],
      })
      expect(fake.db.programa_academico).toHaveLength(1)
    })
  })

  describe('Mapeo de errores de dominio y blindaje técnico', () => {
    it('retorna error de negocio amigable cuando el nombre del programa ya existe', async () => {
      setupActionTest({
        session: { rol: 'ADMINISTRATIVO' },
        seed: {
          programa_academico: [
            {
              id_programa: 1,
              nombre: 'Iniciación Musical',
              descripcion: 'Existente',
            },
          ],
        },
      })

      const res = await createProgramaAction(toFormData(programaValido))

      expect(res).toEqual({
        success: false,
        error: expect.stringMatching(/ya existe/i),
      })
    })

    it('captura fallos de la base de datos sin filtrar detalles técnicos al cliente', async () => {
      const fake = setupActionTest({ session: { rol: 'ADMINISTRATIVO' } })
      fake.failOnce('programa_academico.insert', {
        message: 'Fatal connection error with PostgreSQL pool',
      })

      const res = await createProgramaAction(toFormData(programaValido))

      expect(res.success).toBe(false)
      if (!res.success) {
        expect(res.error).toMatch(/error|base de datos/i)
        expect(res.error).not.toMatch(/PostgreSQL|pool/i)
      }
    })
  })
})
