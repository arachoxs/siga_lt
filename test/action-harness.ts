import { vi, expect } from 'vitest'
import { redirect } from 'next/navigation'
import { createServerClient } from '@supabase/ssr'
import { createClient as createSupabaseAdminSdk } from '@supabase/supabase-js'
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

  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://test.supabase.co')
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'test-publishable-key')
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-role-key')

  vi.mocked(createServerClient).mockReturnValue(
    fake.client as unknown as ReturnType<typeof createServerClient>
  )
  vi.mocked(createSupabaseAdminSdk).mockReturnValue(
    fake.client as unknown as ReturnType<typeof createSupabaseAdminSdk>
  )

  return fake
}

export async function expectRedirect(promise: Promise<unknown>, destination: string) {
  await expect(promise).rejects.toThrow('NEXT_REDIRECT')
  expect(redirect).toHaveBeenLastCalledWith(destination)
}
