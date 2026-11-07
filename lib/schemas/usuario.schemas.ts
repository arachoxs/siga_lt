import { z } from 'zod'
import { paisSchema, municipioColombiaSchema } from './geografia.schemas'

export const tipoDocumentoEnum = z
  .string({ required_error: 'El tipo de documento es requerido' })
  .trim()
  .min(1, 'El tipo de documento es requerido')
  .refine((val) => ['CC', 'TI', 'CE', 'PASAPORTE', 'PEP', 'PPT', 'RC', 'OTRO'].includes(val), {
    message: 'Tipo de documento no válido',
  })

export const generoEnum = z
  .string({ required_error: 'El género es requerido' })
  .trim()
  .min(1, 'El género es requerido')
  .refine((val) => ['MASCULINO', 'FEMENINO', 'OTRO'].includes(val), {
    message: 'Género no válido',
  })

export type TipoDocumento = z.infer<typeof tipoDocumentoEnum>
export type Genero = z.infer<typeof generoEnum>

export const emailSchema = z
  .string({ required_error: 'El correo electrónico es requerido' })
  .trim()
  .min(1, 'El correo electrónico es requerido')
  .max(255, 'El correo electrónico no puede exceder 255 caracteres')
  .email('Ingrese un correo electrónico válido')

export const perfilBaseSchema = z
  .object({
    tipo_documento: tipoDocumentoEnum,
    numero_documento: z
      .string({ required_error: 'El número de documento es requerido' })
      .trim()
      .min(5, 'El número de documento debe tener al menos 5 caracteres')
      .max(15, 'El número de documento no puede exceder 15 caracteres')
      .regex(/^[a-zA-Z0-9-]+$/, 'El número de documento contiene caracteres no permitidos'),
    nombre: z
      .string({ required_error: 'El nombre es requerido' })
      .trim()
      .min(1, 'El nombre es requerido')
      .max(100, 'El nombre no puede exceder 100 caracteres'),
    apellidos: z
      .string({ required_error: 'Los apellidos son requeridos' })
      .trim()
      .min(1, 'Los apellidos son requeridos')
      .max(100, 'Los apellidos no pueden exceder 100 caracteres'),
    fecha_nacimiento: z
      .string({ required_error: 'La fecha de nacimiento es requerida' })
      .trim()
      .min(1, 'La fecha de nacimiento es requerida')
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha de nacimiento debe ser válida')
      .refine((val) => {
        const [year, month, day] = val.split('-').map(Number)
        const date = new Date(year, month - 1, day)
        const esFechaReal =
          date.getFullYear() === year &&
          date.getMonth() === month - 1 &&
          date.getDate() === day
        return esFechaReal && date < new Date()
      }, 'La fecha de nacimiento debe ser válida y encontrarse en el pasado'),
    genero: generoEnum,
    pais_origen: paisSchema,
    ciudad_origen: z.string().optional().nullable(),
    email: emailSchema,
  })
  .superRefine((data, ctx) => {
    if (data.pais_origen === 'Colombia') {
      const parsed = municipioColombiaSchema.safeParse(data.ciudad_origen)
      if (!parsed.success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: parsed.error.issues[0]?.message ?? 'Ciudad o municipio no válido para Colombia',
          path: ['ciudad_origen'],
        })
      }
    }
  })
