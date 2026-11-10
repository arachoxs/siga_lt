import { z } from 'zod'
import {
  paginationParamsSchema,
  PaginationParams,
  PaginatedResult,
} from '@/lib/schemas/pagination.schemas'

export const operacionAuditoriaSchema = z.enum(['INSERT', 'UPDATE', 'DELETE'], {
  message: 'Operación de auditoría inválida. Solo se permite INSERT, UPDATE o DELETE',
})

export type OperacionAuditoria = z.infer<typeof operacionAuditoriaSchema>

export const registroAuditoriaSchema = z.object({
  id_auditoria: z.number(),
  tabla_afectada: z.string(),
  operacion: operacionAuditoriaSchema,
  id_registro: z.string(),
  datos_previos: z.record(z.string(), z.unknown()).nullable(),
  datos_nuevos: z.record(z.string(), z.unknown()).nullable(),
  id_autor: z.string().uuid().nullable(),
  fecha_creacion: z.string(),
})

export type RegistroAuditoria = z.infer<typeof registroAuditoriaSchema>

export const listAuditoriaSchema = paginationParamsSchema

export type ListAuditoriaInput = PaginationParams

export type PaginatedAuditoriaResult = PaginatedResult<RegistroAuditoria>
