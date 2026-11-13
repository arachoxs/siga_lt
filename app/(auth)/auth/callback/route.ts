import { NextResponse, type NextRequest } from 'next/server'
import { type EmailOtpType } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { authService } from '@/features/auth/auth.service'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const token_hash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null

  if (token_hash && type) {
    const supabase = await createClient()

    try {
      await authService.verifyOtp(supabase, { token_hash, type })
      return NextResponse.redirect(new URL('/activar-cuenta', origin))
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
