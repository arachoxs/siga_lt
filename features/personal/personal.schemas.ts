import { z } from 'zod'
import { perfilBaseSchema } from '@/lib/schemas/usuario.schemas'

export const rolPersonalEnum = z.enum(['ADMINISTRATIVO', 'EDUCADOR'], {
  message: 'Rol inválido. Solo se permite ADMINISTRATIVO o EDUCADOR',
})

export type RolPersonal = z.infer<typeof rolPersonalEnum>

export const registerPersonalSchema = perfilBaseSchema.extend({
  rol: rolPersonalEnum,
})

export type RegisterPersonalInput = z.infer<typeof registerPersonalSchema>
