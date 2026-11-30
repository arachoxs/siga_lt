'use server'

import { redirect } from 'next/navigation'
import { createAction } from '@/lib/safe-action'
import { loginSchema, activarPasswordSchema } from './auth.schemas'
import { authService } from './auth.service'

export const loginAction = createAction({
  schema: loginSchema,
  handler: async ({ input, supabase }) => {
    await authService.signInWithPassword(supabase, input)
    redirect('/')
  },
})

export const activarPasswordAction = createAction({
  schema: activarPasswordSchema,
  roles: ['SUPERADMINISTRADOR', 'ADMINISTRATIVO', 'EDUCADOR'],
  handler: async ({ input, supabase }) => {
    await authService.activarPassword(supabase, {
      password: input.password,
    })

    redirect('/')
  },
})

export const logoutAction = createAction({
  handler: async ({ supabase }) => {
    await authService.signOut(supabase)
    redirect('/')
  },
})

export const getSessionProfileAction = createAction({
  handler: async ({ supabase }) => {
    return await authService.getSessionProfile(supabase)
  },
})
