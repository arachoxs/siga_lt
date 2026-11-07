import { SupabaseClient } from '@supabase/supabase-js'

export const personalService = {
  async obtenerEstadoUsuario(supabase: SupabaseClient, idUsuario: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('usuario')
      .select('activo')
      .eq('id_usuario', idUsuario)
      .single()

    if (error || !data) {
      return false
    }

    return Boolean(data.activo)
  },
}
