'use server'

import { createAction } from '@/lib/safe-action'
import { createAdminClient } from '@/lib/supabase/admin'
import { registerPersonalSchema } from './personal.schemas'
import { personalService } from './personal.service'

export const registerPersonalAction = createAction({
  schema: registerPersonalSchema,
  handler: async ({ input }) => {
    const supabase = createAdminClient()
    return await personalService.registerPersonal(supabase, input)
  },
})
