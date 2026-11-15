'use server'

import { createAction } from '@/lib/safe-action'
import { createProgramaSchema } from './programas.schemas'
import { programasService } from './programas.service'

export const createProgramaAction = createAction({
  schema: createProgramaSchema,
  roles: ['ADMINISTRATIVO', 'SUPERADMINISTRADOR'] as const,
  handler: async ({ input, supabase }) => {
    return await programasService.createPrograma(supabase, input)
  },
})
