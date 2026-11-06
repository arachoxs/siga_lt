import { SupabaseClient } from '@supabase/supabase-js'
import { DomainError } from '@/lib/errors'
import { RegisterPersonalInput } from './personal.schemas'

export const personalService = {
  async registerPersonal(supabase: SupabaseClient, input: RegisterPersonalInput) {
    // 1. Validar que no exista un usuario con el mismo documento en la tabla public.usuario
    const { data: usuarioExistente } = await supabase
      .from('usuario')
      .select('numero_documento')
      .eq('numero_documento', input.numero_documento)
      .maybeSingle()

    if (usuarioExistente) {
      throw new DomainError(
        'El número de documento ya se encuentra registrado.',
        'DOCUMENT_ALREADY_EXISTS'
      )
    }

    // 2. Invitar al colaborador vía Supabase Auth Admin
    // - data: Metadatos no sensibles exclusivamente para la plantilla de correo
    const { data: authData, error: errorAuth } =
      await supabase.auth.admin.inviteUserByEmail(input.email, {
        data: {
          nombre: input.nombre,
          apellidos: input.apellidos,
        },
      })

    if (errorAuth || !authData?.user) {
      throw new DomainError(
        'El correo electrónico ya se encuentra registrado.',
        'EMAIL_ALREADY_EXISTS'
      )
    }

    // 3. Blindaje de seguridad: Asignar el rol en app_metadata (inmutable para el usuario final)
    const { error: errorAppMeta } = await supabase.auth.admin.updateUserById(
      authData.user.id,
      {
        app_metadata: {
          rol: input.rol,
        },
      }
    )

    if (errorAppMeta) {
      throw new DomainError(
        'Error al asignar el rol del colaborador.',
        'ROLE_ASSIGNMENT_FAILED'
      )
    }

    return { success: true }
  },
}
