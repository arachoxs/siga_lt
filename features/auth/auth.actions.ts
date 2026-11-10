'use server'

import { redirect } from 'next/navigation'
import { createAction } from '@/lib/safe-action'
import { loginSchema } from './auth.schemas'
import { authService } from './auth.service'

export const loginAction = createAction({
  schema: loginSchema,
  handler: async ({ input, supabase }) => {
    await authService.signInWithPassword(supabase, input)
    redirect('/')
  },
})
