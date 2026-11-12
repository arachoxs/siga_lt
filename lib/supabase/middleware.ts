import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { type SupabaseClient, type User } from '@supabase/supabase-js'
import type { Database } from './database.types'

export interface SessionContext {
  user: User | null
  response: NextResponse
  supabase: SupabaseClient<Database>
}

/**
 * Adaptador de infraestructura para Supabase SSR en el Middleware de Next.js.
 *
 * Responsabilidad única:
 * - Crear el cliente Supabase por petición (sin estado global para entornos Fluid/Edge).
 * - Refrescar el token JWT y sincronizar las cookies de sesión en `supabaseResponse`.
 * - Retornar el usuario autenticado y la respuesta con las cookies listas.
 *
 * NOTA CRÍTICA DE ARQUITECTURA:
 * 1. No colocar este cliente en variables globales: causaría fugas de estado entre usuarios.
 * 2. `supabase.auth.getUser()` es indispensable en cada petición: es el disparador que
 *    activa el callback `setAll` cuando el token expira, evitando cierres de sesión inesperados.
 * 3. Cualquier respuesta generada en el orquestador (`middleware.ts`), sea `redirect` o
 *    `rewrite`, DEBE copiar las cookies acumuladas en `supabaseResponse` antes de enviarse.
 */
export async function updateSession(request: NextRequest): Promise<SessionContext> {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Dispara la validación y renovación del token contra Supabase Auth
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return {
    user,
    response: supabaseResponse,
    supabase,
  }
}
