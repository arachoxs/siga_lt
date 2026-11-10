import { z } from 'zod'

export const paginationParamsSchema = z
  .object({
    pagina: z.coerce.number().int().min(1, 'La página debe ser mayor o igual a 1').default(1),
    limite: z.coerce.number().int().min(1, 'El límite debe ser mayor o igual a 1').max(100, 'El límite no puede superar 100').default(10),
  })
  .default({ pagina: 1, limite: 10 })

export type PaginationParams = z.infer<typeof paginationParamsSchema>

export interface PaginatedResult<T> {
  items: T[]
  total: number
  pagina: number
  limite: number
  totalPaginas: number
}
