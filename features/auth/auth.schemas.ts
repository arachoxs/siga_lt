import { z } from 'zod'
import { emailSchema } from '@/lib/schemas/usuario.schemas'

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'La contraseña es requerida'),
})

export type LoginInput = z.infer<typeof loginSchema>
