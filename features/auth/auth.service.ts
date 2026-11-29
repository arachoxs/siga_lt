import type { AppSupabaseClient } from '@/lib/supabase/types'
import { DomainError } from '@/lib/errors'
import { LoginInput, type AuthCallbackInput } from './auth.schemas'
import { esRolUsuario, type RolUsuario } from '@/features/access/access.schemas'
import { accessService } from '@/features/access/access.service'

export interface SessionUserProfile {
  nombre: string
  email: string
  rol: RolUsuario | null
}

export const authService = {
  async signInWithPassword(supabase: AppSupabaseClient, credentials: LoginInput) {
    const { data, error } = await supabase.auth.signInWithPassword(credentials)

    if (error || !data.user) {
      throw new DomainError(
        'Credenciales inválidas. Por favor verifique sus datos.',
        'INVALID_CREDENTIALS'
      )
    }

    const estaActivo = accessService.esUsuarioActivo(data.user)

    if (!estaActivo) {
      await supabase.auth.signOut()
      throw new DomainError(
        'Su cuenta se encuentra inactiva. Por favor comuníquese con la administración.',
        'ACCOUNT_INACTIVE'
      )
    }

    return data.user
  },

  async verifyOtp(
    supabase: AppSupabaseClient,
    params: AuthCallbackInput
  ) {
    if (!params.token_hash || typeof params.token_hash !== 'string' || params.token_hash.trim() === '') {
      throw new DomainError(
        'El enlace de invitación es inválido o ha expirado.',
        'INVALID_TOKEN'
      )
    }

    if (!params.type) {
      throw new DomainError(
        'El enlace de invitación es inválido o ha expirado.',
        'INVALID_TOKEN'
      )
    }

    const { data, error } = await supabase.auth.verifyOtp({
      type: params.type,
      token_hash: params.token_hash,
    })

    if (error || !data.session || !data.user) {
      throw new DomainError(
        'El enlace de invitación es inválido o ha expirado.',
        'INVALID_TOKEN'
      )
    }

    const estaActivo = accessService.esUsuarioActivo(data.user)

    if (!estaActivo) {
      await supabase.auth.signOut()
      throw new DomainError(
        'Su cuenta se encuentra inactiva. Por favor comuníquese con la administración.',
        'ACCOUNT_INACTIVE'
      )
    }

    return data.user
  },

  async activarPassword(
    supabase: AppSupabaseClient,
    params: { password: string }
  ) {
    const { error: errorUpdate } = await supabase.auth.updateUser({
      password: params.password,
    })

    if (errorUpdate) {
      throw new DomainError(
        'Error al establecer la contraseña. Por favor intente nuevamente.',
        'PASSWORD_UPDATE_FAILED',
        { cause: errorUpdate }
      )
    }

    const { error: errorRpc } = await supabase.rpc('completar_activacion_cuenta')

    if (errorRpc) {
      throw new DomainError(
        'Error al actualizar el estado de la cuenta. Por favor intente nuevamente.',
        'METADATA_UPDATE_FAILED',
        { cause: errorRpc }
      )
    }
  },

  async signOut(supabase: AppSupabaseClient) {
    const { error } = await supabase.auth.signOut()

    if (error) {
      throw new DomainError(
        'Error al cerrar la sesión. Por favor intente nuevamente.',
        'SIGN_OUT_FAILED',
        { cause: error }
      )
    }
  },

  async getSessionProfile(supabase: AppSupabaseClient): Promise<SessionUserProfile> {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()

    if (error || !user) {
      return { nombre: 'Usuario', email: '', rol: null }
    }

    const meta = (user.user_metadata ?? {}) as Record<string, unknown>
    const nombre = typeof meta.nombre === 'string' ? meta.nombre.trim() : ''
    const apellidos = typeof meta.apellidos === 'string' ? meta.apellidos.trim() : ''
    const nombreCompleto = [nombre, apellidos].filter(Boolean).join(' ')

    const rawRol = user.app_metadata?.rol
    const rol = esRolUsuario(rawRol) ? rawRol : null

    return {
      nombre: nombreCompleto || user.email || 'Usuario',
      email: user.email ?? '',
      rol,
    }
  },
}
