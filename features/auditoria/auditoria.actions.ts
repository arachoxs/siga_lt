'use server'

import { createAction } from '@/lib/safe-action'
import { listAuditoriaSchema } from './auditoria.schemas'
import { auditoriaService } from './auditoria.service'

export const listAuditoriaAction = createAction({
  schema: listAuditoriaSchema,
  roles: ['SUPERADMINISTRADOR'],
  handler: async ({ input, supabase }) => {
    return await auditoriaService.listAuditoria(supabase, input)
  },
})
