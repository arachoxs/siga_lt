import type { AppSupabaseClient } from '@/lib/supabase/types'
import { DomainError } from '@/lib/errors'
import {
  ListAuditoriaInput,
  PaginatedAuditoriaResult,
  RegistroAuditoria,
} from './auditoria.schemas'

export const auditoriaService = {
  async listAuditoria(
    supabase: AppSupabaseClient,
    input: ListAuditoriaInput = { pagina: 1, limite: 10 }
  ): Promise<PaginatedAuditoriaResult> {
    const pagina = input.pagina ?? 1
    const limite = input.limite ?? 10
    const from = (pagina - 1) * limite
    const to = from + limite - 1

    const { data, count, error } = await supabase
      .from('registro_auditoria')
      .select('*', { count: 'exact' })
      .order('fecha_creacion', { ascending: false })
      .range(from, to)

    if (error) {
      throw new DomainError(
        'Error al consultar el historial de auditoría.',
        'LIST_AUDITORIA_FAILED',
        { cause: error }
      )
    }

    const total = count ?? 0
    const totalPaginas = Math.ceil(total / limite)

    return {
      items: (data ?? []) as RegistroAuditoria[],
      total,
      pagina,
      limite,
      totalPaginas,
    }
  },
}
