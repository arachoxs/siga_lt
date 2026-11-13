import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { authService } from '@/features/auth/auth.service'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/activar-cuenta'

  if (code) {
    const supabase = await createClient()

    try {
      await authService.exchangeCodeForSession(supabase, code)
      return NextResponse.redirect(new URL(next, origin))
    } catch {
      return NextResponse.redirect(
        new URL('/login?error=enlace_invalido_o_expirado', origin)
      )
    }
  }

  return NextResponse.redirect(
    new URL('/login?error=solicitud_invalida', origin)
  )
}
