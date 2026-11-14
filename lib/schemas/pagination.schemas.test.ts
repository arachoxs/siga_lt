import { describe, it, expect } from 'vitest'
import { paginationParamsSchema } from './pagination.schemas'

describe('paginationParamsSchema', () => {
  it('aplica valores por defecto de pagina 1 y limite 10 cuando no se proporcionan', () => {
    expect(paginationParamsSchema.parse({})).toEqual({ pagina: 1, limite: 10 })
  })

  it('coacciona strings numéricos a números enteros', () => {
    expect(paginationParamsSchema.parse({ pagina: '3', limite: '20' })).toEqual({
      pagina: 3,
      limite: 20,
    })
  })

  it('rechaza páginas menores a 1 o límites superiores a 100', () => {
    expect(paginationParamsSchema.safeParse({ pagina: 0, limite: 101 }).success).toBe(false)
  })
})
