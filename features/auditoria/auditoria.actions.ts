'use server'

import { createAction } from '@/lib/safe-action'
import { accessService } from '@/features/access/access.service'
import { DomainError } from '@/lib/errors'
import { listAuditoriaSchema } from './auditoria.schemas'
import { auditoriaService } from './auditoria.service'

export const listAuditoriaAction = createAction({
  schema: listAuditoriaSchema,
  handler: async ({ input, supabase }) => {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()

    if (error || !user) {
      throw new DomainError('Sesión no válida o expirada.', 'UNAUTHORIZED')
    }

    accessService.verificarRol(
      user.app_metadata?.rol,
      ['SUPERADMINISTRADOR'],
      'No tiene permisos para consultar el historial de auditoría.'
    )

    return await auditoriaService.listAuditoria(supabase, input)
  },
})
