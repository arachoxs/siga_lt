import { vi, expect } from 'vitest'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import type { RolUsuario } from '@/features/access/access.schemas'
import {
  createFakeSupabase,
  type DatabaseSeed,
  type FakeAuthUserSeed,
  type FakeSupabaseOptions,
} from './supabase-fake'

export interface SetupActionTestOptions {
  session?: {
    id?: string
    email?: string
    rol?: RolUsuario | (string & {}) | null
    activo?: boolean
    primer_ingreso?: boolean
  } | null
  seed?: DatabaseSeed
  authUsers?: FakeAuthUserSeed[]
  rpcs?: FakeSupabaseOptions['rpcs']
}

export function setupActionTest(options: SetupActionTestOptions = {}) {
  const authUsers: FakeAuthUserSeed[] = (options.authUsers ?? []).map((u) => ({ ...u }))
  let sessionUserId: string | null = null

  if (options.session !== null) {
    sessionUserId = options.session?.id ?? 'session-user-1'
    const existing = authUsers.find((u) => u.id === sessionUserId)
    if (existing) {
      Object.assign(existing, options.session, { id: sessionUserId })
    } else {
      authUsers.unshift({ rol: 'SUPERADMINISTRADOR', ...options.session, id: sessionUserId })
    }
  }

  const fake = createFakeSupabase({
    seed: options.seed,
    authUsers,
    sessionUserId,
    rpcs: options.rpcs,
  })

  vi.mocked(createClient).mockResolvedValue(
    fake.client as unknown as Awaited<ReturnType<typeof createClient>>
  )
  vi.mocked(createAdminClient).mockReturnValue(
    fake.client as unknown as ReturnType<typeof createAdminClient>
  )

  return fake
}

export async function expectRedirect(promise: Promise<unknown>, destination: string) {
  await expect(promise).rejects.toThrow('NEXT_REDIRECT')
  expect(redirect).toHaveBeenCalledWith(destination)
}
