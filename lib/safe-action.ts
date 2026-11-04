import { z } from 'zod'

export type FieldErrors = Record<string, string[]>

// Contrato de respuesta estándar para todas las Server Actions
export type ActionResponse<T = void> =
  | { success: true; data?: T; message?: string }
  | { success: false; error: string; fieldErrors?: FieldErrors }

// Error de dominio/negocio: expone su mensaje directamente al cliente
export class DomainError extends Error {
  constructor(message: string, public readonly code?: string) {
    super(message)
    this.name = 'DomainError'
  }
}

// Wrapper de orden superior para crear Server Actions declarativas y seguras
export function createAction<TSchema extends z.ZodTypeAny | undefined, TOutput>(options: {
  schema?: TSchema
  handler: (args: { input: TSchema extends z.ZodTypeAny ? z.infer<TSchema> : undefined }) => Promise<TOutput>
}) {
  return async (rawInput?: unknown): Promise<ActionResponse<TOutput>> => {
    try {
      // 1. Normalización y validación de entrada con Zod
      let input: any = undefined
      if (options.schema) {
        const raw = rawInput instanceof FormData ? Object.fromEntries(rawInput.entries()) : (rawInput ?? {})
        const parsed = options.schema.safeParse(raw)
        if (!parsed.success) {
          return {
            success: false,
            error: 'Por favor verifique los campos marcados.',
            fieldErrors: parsed.error.flatten().fieldErrors,
          }
        }
        input = parsed.data
      }

      // 2. Ejecución del caso de uso de negocio (RLS gobierna la seguridad en DB)
      const data = await options.handler({ input })
      return { success: true, data }
    } catch (error: any) {
      // Relanzar errores de redirección de Next.js (no son fallos)
      if (typeof error === 'object' && error?.digest?.startsWith('NEXT_REDIRECT')) throw error
      // Exponer mensajes controlados de negocio
      if (error instanceof DomainError) return { success: false, error: error.message }
      // Ocultar excepciones técnicas no controladas
      return { success: false, error: 'Ocurrió un error inesperado en el servidor. Por favor intente más tarde.' }
    }
  }
}
