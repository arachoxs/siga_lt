import { describe, it, expect } from 'vitest'
import { paginationParamsSchema } from './pagination.schemas'

describe('paginationParamsSchema', () => {
  it('aplica valores por defecto de pagina 1 y limite 10 cuando no se proporcionan', () => {
    const parsed = paginationParamsSchema.safeParse({})
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data).toEqual({ pagina: 1, limite: 10 })
    }
  })

  it('coacciona strings numéricos a números enteros', () => {
    const parsed = paginationParamsSchema.safeParse({ pagina: '3', limite: '20' })
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data).toEqual({ pagina: 3, limite: 20 })
    }
  })

  it('rechaza páginas menores a 1 o límites superiores a 100', () => {
    const menorUno = paginationParamsSchema.safeParse({ pagina: 0, limite: 101 })
    expect(menorUno.success).toBe(false)
  })
})
