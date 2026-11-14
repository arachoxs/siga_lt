import { z } from 'zod'

/**
 * Normaliza el nombre de un programa para comparaciones y unicidad:
 * - Elimina espacios iniciales y finales, y colapsa espacios intermedios múltiples.
 * - Convierte a minúsculas.
 * - Reemplaza tildes y diéresis vocálicas (á, é, í, ó, ú, ü).
 * - PRESERVA la letra ñ/Ñ según las reglas lingüísticas del español.
 */
export function normalizarNombrePrograma(nombre: string): string {
  if (!nombre) return ''
  return nombre
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .replace(/[áàäâ]/g, 'a')
    .replace(/[éèëê]/g, 'e')
    .replace(/[íìïî]/g, 'i')
    .replace(/[óòöô]/g, 'o')
    .replace(/[úùüû]/g, 'u')
}

// Helper para edades opcionales compatibles con FormData y JSON
const optionalEdadSchema = z
  .preprocess((val) => {
    if (val === '' || val === null || val === undefined) return null
    const num = Number(val)
    return Number.isFinite(num) ? num : val
  }, z
    .number({ error: 'La edad debe ser un número válido' })
    .int('La edad debe ser un número entero')
    .min(1, 'La edad debe ser mayor o igual a 1')
    .max(120, 'La edad no puede superar 120 años')
    .nullable()
    .optional())
  .default(null)

// Helper para texto opcional limpio compatible con FormData y JSON
const optionalTextoSchema = z
  .preprocess((val) => {
    if (val === '' || val === null || val === undefined) return null
    if (typeof val === 'string') {
      const trimmed = val.trim()
      return trimmed === '' ? null : trimmed
    }
    return val
  }, z.string().nullable().optional())
  .default(null)

export const createProgramaSchema = z
  .object({
    nombre: z
      .string({ error: 'El nombre es requerido' })
      .trim()
      .min(3, 'El nombre debe tener al menos 3 caracteres')
      .max(150, 'El nombre no puede exceder 150 caracteres'),
    descripcion: z
      .string({ error: 'La descripción es obligatoria' })
      .trim()
      .min(1, 'La descripción es obligatoria'),
    edad_minima: optionalEdadSchema,
    edad_maxima: optionalEdadSchema,
    requisitos_adicionales: optionalTextoSchema,
  })
  .superRefine((data, ctx) => {
    if (
      typeof data.edad_minima === 'number' &&
      typeof data.edad_maxima === 'number' &&
      data.edad_maxima < data.edad_minima
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'La edad máxima no puede ser menor a la edad mínima',
        path: ['edad_maxima'],
      })
    }
  })

export type CreateProgramaInput = z.infer<typeof createProgramaSchema>
