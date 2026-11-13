import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { authService } from '@/features/auth/auth.service'
import { authCallbackSchema } from '@/features/auth/auth.schemas'
import { DomainError } from '@/lib/errors'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const parsed = authCallbackSchema.safeParse(Object.fromEntries(searchParams))

  if (!parsed.success) {
    return NextResponse.redirect(new URL('/login?error=solicitud_invalida', origin))
  }

  try {
    const supabase = await createClient()
    await authService.verifyOtp(supabase, parsed.data)
    return NextResponse.redirect(new URL('/activar-cuenta', origin))
  } catch (error) {
    if (error instanceof DomainError) {
      const errorParam = error.code === 'ACCOUNT_INACTIVE' ? 'cuenta_inactiva' : 'enlace_invalido_o_expirado'
      return NextResponse.redirect(new URL(`/login?error=${errorParam}`, origin))
    }

    console.error('[Auth Callback Error]:', error)
    return NextResponse.redirect(new URL('/login?error=error_servidor', origin))
  }
}
