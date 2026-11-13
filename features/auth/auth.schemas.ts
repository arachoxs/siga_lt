import { z } from 'zod'
import { emailSchema } from '@/lib/schemas/usuario.schemas'

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'La contraseña es requerida'),
})

export type LoginInput = z.infer<typeof loginSchema>

export const activarPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'La contraseña debe tener al menos 8 caracteres')
      .regex(/[a-z]/, 'La contraseña debe contener al menos una letra minúscula')
      .regex(/[A-Z]/, 'La contraseña debe contener al menos una letra mayúscula')
      .regex(/[0-9]/, 'La contraseña debe contener al menos un número')
      .regex(/[^A-Za-z0-9]/, 'La contraseña debe contener al menos un carácter especial o símbolo'),
    confirmacionPassword: z.string().min(1, 'La confirmación de la contraseña es requerida'),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmacionPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Las contraseñas no coinciden',
        path: ['confirmacionPassword'],
      })
    }
  })

export type ActivarPasswordInput = z.infer<typeof activarPasswordSchema>

export const authCallbackSchema = z.object({
  token_hash: z.string().trim().min(1, 'El token de verificación es requerido'),
  type: z.enum(['signup', 'invite', 'magiclink', 'recovery', 'email_change', 'email']),
})

export type AuthCallbackInput = z.infer<typeof authCallbackSchema>

