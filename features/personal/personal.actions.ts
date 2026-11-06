'use server'

import { createAction } from '@/lib/safe-action'
import { createClient } from '@/lib/supabase/server'
import { registerPersonalSchema } from './personal.schemas'
import { personalService } from './personal.service'

export const registerPersonalAction = createAction({
  schema: registerPersonalSchema,
  handler: async ({ input }) => {
    const supabase = await createClient()
    return await personalService.registerPersonal(supabase, input)
  },
})
