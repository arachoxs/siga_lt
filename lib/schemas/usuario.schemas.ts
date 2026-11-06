import { z } from 'zod'
import { paisEnum, MUNICIPIOS_COLOMBIA } from './geografia.schemas'

export const tipoDocumentoEnum = z.enum(
  ['CC', 'TI', 'CE', 'PASAPORTE', 'PEP', 'PPT', 'RC', 'OTRO'],
  {
    message: 'Tipo de documento no válido',
  }
)

export const generoEnum = z.enum(['MASCULINO', 'FEMENINO', 'OTRO'], {
  message: 'Género no válido',
})

export type TipoDocumento = z.infer<typeof tipoDocumentoEnum>
export type Genero = z.infer<typeof generoEnum>

export const perfilBaseSchema = z
  .object({
    tipo_documento: tipoDocumentoEnum,
    numero_documento: z
      .string()
      .trim()
      .min(1, 'El número de documento es requerido')
      .max(30, 'El número de documento no puede exceder 30 caracteres')
      .regex(/^[a-zA-Z0-9-]+$/, 'El número de documento contiene caracteres no permitidos'),
    nombre: z
      .string()
      .trim()
      .min(1, 'El nombre es requerido')
      .max(100, 'El nombre no puede exceder 100 caracteres'),
    apellidos: z
      .string()
      .trim()
      .min(1, 'Los apellidos son requeridos')
      .max(100, 'Los apellidos no pueden exceder 100 caracteres'),
    fecha_nacimiento: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe tener formato AAAA-MM-DD')
      .refine((val) => {
        const [year, month, day] = val.split('-').map(Number)
        const date = new Date(year, month - 1, day)
        // Validar existencia real en calendario (ej: evitar 31 de febrero)
        const esFechaReal =
          date.getFullYear() === year &&
          date.getMonth() === month - 1 &&
          date.getDate() === day
        return esFechaReal && date < new Date()
      }, 'La fecha de nacimiento debe ser válida y encontrarse en el pasado'),
    genero: generoEnum,
    pais_origen: paisEnum,
    ciudad_origen: z.string().optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.pais_origen === 'Colombia') {
      const ciudad = data.ciudad_origen ? data.ciudad_origen.trim() : ''
      if (!ciudad || !MUNICIPIOS_COLOMBIA.includes(ciudad)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Ciudad o municipio no válido para Colombia',
          path: ['ciudad_origen'],
        })
      }
    }
  })
