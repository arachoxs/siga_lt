import { SupabaseClient } from '@supabase/supabase-js'
import { DomainError } from '@/lib/errors'
import { RegisterPersonalInput } from './personal.schemas'

export const personalService = {
  async registerPersonal(supabase: SupabaseClient, input: RegisterPersonalInput) {
    // 1. Validar que no exista un usuario con el mismo documento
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

    return { success: true }
  },
}
