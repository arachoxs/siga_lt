import { SupabaseClient } from '@supabase/supabase-js'
import { DomainError } from '@/lib/errors'
import { LoginInput } from './auth.schemas'

export const authService = {
  async signInWithPassword(supabase: SupabaseClient, credentials: LoginInput) {
    const { data, error } = await supabase.auth.signInWithPassword(credentials)

    if (error || !data.user) {
      throw new DomainError(
        'Credenciales inválidas. Por favor verifique sus datos.',
        'INVALID_CREDENTIALS'
      )
    }

    return data.user
  },
}
