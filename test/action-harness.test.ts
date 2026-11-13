import { describe, it, expect } from 'vitest'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { createAction, createAdminAction } from '@/lib/safe-action'
import { setupActionTest, expectRedirect } from './action-harness'

describe('action-harness', () => {
  it('inyecta sesión y seed a través de createAction respetando la verificación de roles', async () => {
    setupActionTest({
      session: { id: 'educador-1', rol: 'EDUCADOR' },
      seed: { usuario: [{ numero_documento: '1000000001', nombre: 'Carlos' }] },
    })

    const consultarAction = createAction({
      roles: ['EDUCADOR'],
      schema: z.object({ documento: z.string() }),
      handler: async ({ input, supabase }) => {
        const { data } = await supabase
          .from('usuario')
          .select('nombre')
          .eq('numero_documento', input.documento)
          .maybeSingle()
        return data
      },
    })

    const res = await consultarAction({ documento: '1000000001' })
    expect(res).toEqual({ success: true, data: { nombre: 'Carlos' } })
  })

  it('soporta session: null para rechazar acciones protegidas sin sesión', async () => {
    setupActionTest({ session: null })

    const protegidaAction = createAction({
      roles: ['EDUCADOR'],
      handler: async () => 'ok',
    })

    const res = await protegidaAction()
    expect(res).toEqual({ success: false, error: 'Sesión no válida o expirada.' })
  })

  it('inyecta cliente admin y usuario en createAdminAction cuando la sesión es SUPERADMINISTRADOR', async () => {
    const fake = setupActionTest({
      session: { id: 'super-1', rol: 'SUPERADMINISTRADOR' },
      authUsers: [{ id: 'target-1', rol: 'EDUCADOR', activo: true }],
    })

    const adminAction = createAdminAction({
      handler: async ({ supabase, user }) => {
        await supabase.auth.admin.updateUserById('target-1', { app_metadata: { activo: false } })
        return { autorId: user.id }
      },
    })

    const res = await adminAction()
    expect(res).toEqual({ success: true, data: { autorId: 'super-1' } })
    expect(fake.auth.findUser('target-1')?.app_metadata.activo).toBe(false)
  })

  it('expectRedirect verifica redirecciones reales de Next.js dentro de una Server Action', async () => {
    setupActionTest()

    const redirectAction = createAction({
      handler: async () => {
        redirect('/panel')
      },
    })

    await expectRedirect(redirectAction(), '/panel')
  })
})
