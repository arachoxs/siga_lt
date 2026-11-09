import { z } from 'zod'
import { perfilBaseSchema } from '@/lib/schemas/usuario.schemas'

export const rolPersonalEnum = z.enum(['ADMINISTRATIVO', 'EDUCADOR'], {
  message: 'Rol inválido. Solo se permite ADMINISTRATIVO o EDUCADOR',
})

export type RolPersonal = z.infer<typeof rolPersonalEnum>

// Documentos válidos exclusivamente para mayores de edad (excluye TI y RC)
const DOCUMENTOS_MENOR_EDAD = new Set(['TI', 'RC'])

export const registerPersonalSchema = perfilBaseSchema
  .extend({
    rol: rolPersonalEnum,
  })
  .superRefine((data, ctx) => {
    // 1. Excluir documentos de menores de edad
    if (DOCUMENTOS_MENOR_EDAD.has(data.tipo_documento)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Tipo de documento no válido para vinculación de personal adulto',
        path: ['tipo_documento'],
      })
    }

    // 2. Validar edad entre 18 y 100 años
    if (data.fecha_nacimiento) {
      const [year, month, day] = data.fecha_nacimiento.split('-').map(Number)
      const hoy = new Date()

      // Calcular edad exacta considerando año, mes y día
      let edad = hoy.getFullYear() - year
      const mesActual = hoy.getMonth() + 1
      const diaActual = hoy.getDate()

      if (mesActual < month || (mesActual === month && diaActual < day)) {
        edad--
      }

      if (edad < 18) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'El colaborador debe ser mayor de 18 años para su vinculación',
          path: ['fecha_nacimiento'],
        })
      } else if (edad > 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'La fecha de nacimiento no puede ser mayor a 100 años',
          path: ['fecha_nacimiento'],
        })
      }
    }
  })

export type RegisterPersonalInput = z.infer<typeof registerPersonalSchema>

export const desactivarPersonalSchema = z.object({
  idUsuario: z.string().uuid({ message: 'El identificador de usuario debe ser un UUID válido' }),
})

export type DesactivarPersonalInput = z.infer<typeof desactivarPersonalSchema>

export const listPersonalSchema = z
  .object({
    pagina: z.coerce.number().int().min(1).default(1),
    limite: z.coerce.number().int().min(1).max(100).default(10),
  })
  .default({ pagina: 1, limite: 10 })

export type ListPersonalInput = z.infer<typeof listPersonalSchema>

export interface PersonalColaborador {
  id_usuario: string
  nombre_de_usuario: string
  tipo_documento: string
  numero_documento: string
  nombre: string
  apellidos: string
  email: string
  rol: RolPersonal
  activo: boolean
}

export interface PaginatedPersonalResult {
  items: PersonalColaborador[]
  total: number
  pagina: number
  limite: number
  totalPaginas: number
}
