import { describe, it, expect } from 'vitest'
import { z } from 'zod'
import { createAction } from './safe-action'
import { DomainError } from './errors'

describe('createAction pipeline', () => {
  it('retorna error de validación cuando los datos no cumplen con el schema', async () => {
    const schema = z.object({
      email: z.string().email('Correo inválido'),
      age: z.coerce.number().min(18, 'Debe ser mayor de edad'),
    })

    const action = createAction({
      schema,
      handler: async () => 'ok',
    })

    const formData = new FormData()
    formData.append('email', 'no-es-un-email')
    formData.append('age', '15')

    const result = await action(formData)

    expect(result).toEqual({
      success: false,
      error: 'Por favor verifique los campos marcados.',
      fieldErrors: {
        email: ['Correo inválido'],
        age: ['Debe ser mayor de edad'],
      },
    })
  })

  it('captura DomainError y expone su mensaje en ActionError', async () => {
    const action = createAction({
      handler: async () => {
        throw new DomainError('Credenciales incorrectas', 'INVALID_CREDENTIALS')
      },
    })

    const result = await action({})

    expect(result).toEqual({
      success: false,
      error: 'Credenciales incorrectas',
    })
  })

  it('oculta errores no controlados y expone un mensaje genérico de servidor', async () => {
    const action = createAction({
      handler: async () => {
        throw new Error('Database connection failed - secret credentials leaked')
      },
    })

    const result = await action({})

    expect(result).toEqual({
      success: false,
      error: 'Ocurrió un error inesperado en el servidor. Por favor intente más tarde.',
    })
  })

  it('relanza errores de redirección de Next.js', async () => {
    const redirectError = Object.assign(new Error('NEXT_REDIRECT'), {
      digest: 'NEXT_REDIRECT;replace;/admin;307;',
    })

    const action = createAction({
      handler: async () => {
        throw redirectError
      },
    })

    await expect(action({})).rejects.toThrow('NEXT_REDIRECT')
  })

  it('ejecuta el handler con éxito y retorna ActionSuccess con data tipada', async () => {
    const schema = z.object({
      name: z.string(),
    })

    const action = createAction({
      schema,
      handler: async ({ input }) => {
        return { greeting: `Hola ${input.name}` }
      },
    })

    const result = await action({ name: 'Juan' })

    expect(result).toEqual({
      success: true,
      data: { greeting: 'Hola Juan' },
    })
  })
})
