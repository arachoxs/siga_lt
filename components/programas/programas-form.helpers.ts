import {
  createProgramaSchema,
  type CreateProgramaInput,
} from '@/features/programas/programas.schemas'

export interface ValidateProgramaFieldParams {
  name: string
  value: string
  currentValues?: Record<string, string>
}

/**
 * Valida un campo individual en tiempo real contra las reglas de Zod.
 * Retorna un arreglo de errores o null si el campo es válido.
 */
export function validateProgramaField({
  name,
  value,
  currentValues = {},
}: ValidateProgramaFieldParams): string[] | null {
  const merged = {
    ...currentValues,
    [name]: value,
  }

  // Preparamos un objeto con valores mínimos para que Zod pueda evaluar el campo individual
  const dataToValidate: Record<string, unknown> = {
    nombre: name === 'nombre' ? value : merged.nombre || 'Nombre de prueba',
    descripcion: name === 'descripcion' ? value : merged.descripcion || 'Descripción de prueba',
    edad_minima: merged.edad_minima,
    edad_maxima: merged.edad_maxima,
    requisitos_adicionales: merged.requisitos_adicionales,
  }

  const result = createProgramaSchema.safeParse(dataToValidate)
  if (!result.success) {
    const issues = result.error.flatten().fieldErrors
    const fieldError = issues[name as keyof typeof issues]
    if (fieldError && fieldError.length > 0) {
      return fieldError
    }
  }

  return null
}

/**
 * Valida el formulario completo en el cliente antes de invocar la Server Action.
 */
export function validateProgramaFormClient(formData: FormData): {
  errors: Record<string, string[]> | null
  data: CreateProgramaInput | null
} {
  const raw = Object.fromEntries(formData.entries())
  const result = createProgramaSchema.safeParse(raw)

  if (!result.success) {
    return {
      errors: result.error.flatten().fieldErrors,
      data: null,
    }
  }

  return {
    errors: null,
    data: result.data,
  }
}

/**
 * Formatea de forma legible los requisitos de edad para la confirmación de registro.
 */
export function formatRequisitosEdad(
  edadMinima?: number | null,
  edadMaxima?: number | null
): string {
  if (edadMinima && edadMaxima) {
    if (edadMinima === edadMaxima) {
      return `Exclusivo para ${edadMinima} años`
    }
    return `De ${edadMinima} a ${edadMaxima} años`
  }
  if (edadMinima) {
    return `A partir de ${edadMinima} años`
  }
  if (edadMaxima) {
    return `Hasta ${edadMaxima} años`
  }
  return 'Sin restricción de edad (Todo público)'
}
