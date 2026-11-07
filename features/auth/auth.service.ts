import { SupabaseClient } from '@supabase/supabase-js'
import { DomainError } from '@/lib/errors'
import { LoginInput } from './auth.schemas'
import { personalService } from '@/features/personal/personal.service'

export const authService = {
  async signInWithPassword(supabase: SupabaseClient, credentials: LoginInput) {
    const { data, error } = await supabase.auth.signInWithPassword(credentials)

    if (error || !data.user) {
      throw new DomainError(
        'Credenciales inválidas. Por favor verifique sus datos.',
        'INVALID_CREDENTIALS'
      )
    }

    const estaActivo = await personalService.obtenerEstadoUsuario(supabase, data.user.id)

    if (!estaActivo) {
      await supabase.auth.signOut()
      throw new DomainError(
        'Su cuenta se encuentra inactiva. Por favor comuníquese con la administración.',
        'ACCOUNT_INACTIVE'
      )
    }

    return data.user
  },
}
