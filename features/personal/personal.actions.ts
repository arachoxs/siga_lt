'use server'

import { createAction } from '@/lib/safe-action'
import { registerPersonalSchema } from './personal.schemas'

export const registerPersonalAction = createAction({
  schema: registerPersonalSchema,
  handler: async () => {
    return { success: true }
  },
})
