import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'
import { accessService } from '@/features/access/access.service'
import { personalService } from '@/features/personal/personal.service'

/**
 * Orquestador principal de Next.js:
 * 1. Obtiene la sesión y cookies refrescadas desde el adaptador de Supabase.
 * 2. Consulta la decisión al motor puro de acceso (pasando rol crudo sin aserciones).
 * 3. Despacha la respuesta (allow, redirect, rewrite) preservando las cookies de sesión.
 */
export async function proxy(request: NextRequest) {
  const { user: initialUser, response: supabaseResponse, supabase } = await updateSession(request)

  let user = initialUser
  if (user && supabase) {
    const estaActivo = await personalService.obtenerEstadoUsuario(supabase, user.id)
    if (!estaActivo) {
      await supabase.auth.signOut()
      user = null
    }
  }

  const role = user?.app_metadata?.rol ?? null
  const isAuthenticated = !!user

  const decision = accessService.evaluateRequest({
    pathname: request.nextUrl.pathname,
    isAuthenticated,
    role,
  })

  if (decision.action === 'redirect') {
    const redirectUrl = new URL(decision.destination, request.url)
    const redirectResponse = NextResponse.redirect(redirectUrl)

    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie.name, cookie.value, cookie)
    })

    return redirectResponse
  }

  if (decision.action === 'rewrite') {
    const rewriteUrl = request.nextUrl.clone()
    rewriteUrl.pathname = decision.destination
    const rewriteResponse = NextResponse.rewrite(rewriteUrl, { request })

    supabaseResponse.cookies.getAll().forEach((cookie) => {
      rewriteResponse.cookies.set(cookie.name, cookie.value, cookie)
    })

    return rewriteResponse
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Interceptar todas las rutas excepto:
     * - _next/static (archivos estáticos)
     * - _next/image (optimización de imágenes)
     * - favicon.ico (icono)
     * - archivos con extensiones estáticas (.svg, .png, .jpg, etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
