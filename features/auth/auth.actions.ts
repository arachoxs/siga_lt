'use server'

import { redirect } from 'next/navigation'
import { createAction } from '@/lib/safe-action'
import { createClient } from '@/lib/supabase/server'
import { loginSchema } from './auth.schemas'
import { authService } from './auth.service'

export { loginSchema } from './auth.schemas'

export const loginAction = createAction({
  schema: loginSchema,
  handler: async ({ input }) => {
    const supabase = await createClient()
    await authService.signInWithPassword(supabase, input)
    redirect('/')
  },
})
