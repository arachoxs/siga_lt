import { z } from 'zod'
import { DomainError } from '@/lib/errors'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { accessService } from '@/features/access/access.service'

export type FieldErrors = Record<string, string[]>

// Contrato de respuesta estándar para todas las Server Actions
export type ActionResponse<T = void> =
  | { success: true; data?: T; message?: string }
  | { success: false; error: string; fieldErrors?: FieldErrors }

// Helper privado para identificar redirecciones internas de Next.js sin depender de APIs experimentales
function isRedirectError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'digest' in error &&
    typeof (error as { digest?: unknown }).digest === 'string' &&
    (error as { digest: string }).digest.startsWith('NEXT_REDIRECT')
  )
}

// Wrapper de orden superior para crear Server Actions declarativas y seguras
export function createAction<TSchema extends z.ZodTypeAny | undefined, TOutput>(options: {
  schema?: TSchema
  handler: (args: { input: TSchema extends z.ZodTypeAny ? z.infer<TSchema> : undefined }) => Promise<TOutput>
}) {
  return async (rawInput?: unknown): Promise<ActionResponse<TOutput>> => {
    try {
      // 1. Normalización y validación de entrada con Zod
      let input = undefined as (TSchema extends z.ZodTypeAny ? z.infer<TSchema> : undefined)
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
        input = parsed.data as (TSchema extends z.ZodTypeAny ? z.infer<TSchema> : undefined)
      }

      // 2. Ejecución del caso de uso de negocio (RLS gobierna la seguridad en DB)
      const data = await options.handler({ input })
      return { success: true, data }
    } catch (error: unknown) {
      // Relanzar errores de redirección de Next.js (no son fallos)
      if (isRedirectError(error)) throw error
      // Exponer mensajes controlados de negocio
      if (error instanceof DomainError) return { success: false, error: error.message }
      // Ocultar excepciones técnicas no controladas
      return { success: false, error: 'Ocurrió un error inesperado en el servidor. Por favor intente más tarde.' }
    }
  }
}

// Wrapper para acciones reservadas exclusivamente al SUPERADMINISTRADOR
export function createAdminAction<TSchema extends z.ZodTypeAny | undefined, TOutput>(options: {
  schema?: TSchema
  errorMessage?: string
  handler: (args: {
    input: TSchema extends z.ZodTypeAny ? z.infer<TSchema> : undefined
    user: NonNullable<Awaited<ReturnType<Awaited<ReturnType<typeof createClient>>['auth']['getUser']>>['data']['user']>
    supabase: Awaited<ReturnType<typeof createClient>>
    adminSupabase: ReturnType<typeof createAdminClient>
  }) => Promise<TOutput>
}) {
  return createAction({
    schema: options.schema,
    handler: async ({ input }) => {
      const supabase = await createClient()
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser()

      if (error || !user) {
        throw new DomainError('Sesión no válida o expirada.', 'UNAUTHORIZED')
      }

      accessService.verificarRol(
        user.app_metadata?.rol,
        ['SUPERADMINISTRADOR'],
        options.errorMessage ?? 'No tiene permisos para realizar esta acción.'
      )

      const adminSupabase = createAdminClient()
      return await options.handler({
        input,
        user,
        supabase,
        adminSupabase,
      })
    },
  })
}
